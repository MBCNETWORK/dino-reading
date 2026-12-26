import SwiftUI
import WebKit
import AVFoundation

struct StarAcademyWebView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.websiteDataStore = .default()
        config.preferences.javaScriptCanOpenWindowsAutomatically = false

        let schemeHandler = LocalWebSchemeHandler(subdirectory: "Web")
        config.setURLSchemeHandler(schemeHandler, forURLScheme: "staracademy")
        #if DEBUG
        config.userContentController.add(context.coordinator, name: "qaLog")
        #endif

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = context.coordinator
        webView.isOpaque = false
        let bg = UIColor(red: 0x1b / 255.0, green: 0x2a / 255.0, blue: 0x6b / 255.0, alpha: 1.0)
        webView.backgroundColor = bg
        webView.scrollView.backgroundColor = bg
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.allowsBackForwardNavigationGestures = false
        webView.allowsLinkPreview = false

        context.coordinator.schemeHandler = schemeHandler

        if let url = URL(string: "staracademy://app/index.html") {
            webView.load(URLRequest(url: url))
        }
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            #if DEBUG
            print("QA_LOG:", message.body)
            #endif
        }
        var schemeHandler: LocalWebSchemeHandler?

        func webView(
            _ webView: WKWebView,
            decidePolicyFor navigationAction: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.cancel)
                return
            }
            if url.scheme == "staracademy" || url.scheme == "about" {
                decisionHandler(.allow)
            } else {
                decisionHandler(.cancel)
            }
        }

        #if DEBUG
        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            let args = ProcessInfo.processInfo.arguments
            guard let idx = args.firstIndex(of: "-qaScreen"), idx + 1 < args.count else { return }
            let screen = args[idx + 1]
            let js: String
            switch screen {
            case "map":
                js = "setTimeout(()=>{ const b=document.getElementById('btn-play'); if(b) b.click(); }, 350);"
            case "letter":
                js = "setTimeout(()=>{ const b=document.getElementById('btn-play'); if(b) b.click(); setTimeout(()=>{ const n=document.querySelector('.map-node'); if(n) n.click(); }, 450); }, 350);"
            case "blend":
                js = """
                setTimeout(()=>{
                  try {
                    const s = JSON.parse(localStorage.getItem('starAcademySave_v1') || '{}');
                    s.unlocked = 6; s.belts = ['white','yellow','orange','green','blue']; s.seenIntro = true;
                    localStorage.setItem('starAcademySave_v1', JSON.stringify(s));
                  } catch(e){}
                  location.reload();
                }, 150);
                """
            case "blend_open":
                js = "setTimeout(()=>{ const b=document.getElementById('btn-play'); if(b) b.click(); setTimeout(()=>{ const ns=document.querySelectorAll('.map-node'); if(ns[5]) ns[5].click(); }, 450); }, 350);"
            case "dex":
                js = "setTimeout(()=>{ const b=document.getElementById('btn-dex'); if(b) b.click(); }, 350);"
            case "audio_check":
                js = """
                setTimeout(async ()=>{
                  try {
                    const r = await fetch('audio/a.mp3');
                    const buf = await r.arrayBuffer();
                    window.webkit.messageHandlers.qaLog && window.webkit.messageHandlers.qaLog.postMessage('AUDIO_OK:' + r.status + ':' + buf.byteLength);
                  } catch(e) {
                    window.webkit.messageHandlers.qaLog && window.webkit.messageHandlers.qaLog.postMessage('AUDIO_ERR:' + e);
                  }
                }, 300);
                """
            default:
                js = ""
            }
            if !js.isEmpty {
                webView.evaluateJavaScript(js, completionHandler: nil)
            }
        }
        #endif
    }
}

final class LocalWebSchemeHandler: NSObject, WKURLSchemeHandler {
    private let rootURL: URL

    init(subdirectory: String) {
        if let bundleWeb = Bundle.main.resourceURL?.appendingPathComponent(subdirectory, isDirectory: true) {
            self.rootURL = bundleWeb.standardizedFileURL
        } else {
            self.rootURL = Bundle.main.bundleURL.standardizedFileURL
        }
        super.init()
    }

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let requestURL = urlSchemeTask.request.url else {
            urlSchemeTask.didFailWithError(URLError(.badURL))
            return
        }

        var relPath = requestURL.path
        while relPath.hasPrefix("/") {
            relPath.removeFirst()
        }
        if relPath.isEmpty {
            relPath = "index.html"
        }

        let fileURL = rootURL.appendingPathComponent(relPath).standardizedFileURL
        guard fileURL.path.hasPrefix(rootURL.path),
              FileManager.default.fileExists(atPath: fileURL.path),
              let data = try? Data(contentsOf: fileURL) else {
            let notFound = HTTPURLResponse(
                url: requestURL,
                statusCode: 404,
                httpVersion: "HTTP/1.1",
                headerFields: ["Content-Type": "text/plain"]
            )!
            urlSchemeTask.didReceive(notFound)
            urlSchemeTask.didReceive(Data("Not Found".utf8))
            urlSchemeTask.didFinish()
            return
        }

        let mime = Self.mimeType(for: fileURL.pathExtension.lowercased())

        if let rangeHeader = urlSchemeTask.request.value(forHTTPHeaderField: "Range"),
           rangeHeader.hasPrefix("bytes=") {
            let spec = rangeHeader.dropFirst("bytes=".count)
            let parts = spec.split(separator: "-", omittingEmptySubsequences: false)
            let total = data.count
            let start = Int(parts.first ?? "") ?? 0
            let end = parts.count > 1 && !parts[1].isEmpty ? min(Int(parts[1]) ?? (total - 1), total - 1) : (total - 1)
            if start >= 0 && start <= end && start < total {
                let slice = data.subdata(in: start..<(end + 1))
                let headers: [String: String] = [
                    "Content-Type": mime,
                    "Content-Length": "\(slice.count)",
                    "Content-Range": "bytes \(start)-\(end)/\(total)",
                    "Accept-Ranges": "bytes",
                    "Access-Control-Allow-Origin": "*",
                    "Cache-Control": "no-cache"
                ]
                let response = HTTPURLResponse(
                    url: requestURL,
                    statusCode: 206,
                    httpVersion: "HTTP/1.1",
                    headerFields: headers
                )!
                urlSchemeTask.didReceive(response)
                urlSchemeTask.didReceive(slice)
                urlSchemeTask.didFinish()
                return
            }
        }

        let headers: [String: String] = [
            "Content-Type": mime,
            "Content-Length": "\(data.count)",
            "Accept-Ranges": "bytes",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-cache"
        ]
        let response = HTTPURLResponse(
            url: requestURL,
            statusCode: 200,
            httpVersion: "HTTP/1.1",
            headerFields: headers
        )!
        urlSchemeTask.didReceive(response)
        urlSchemeTask.didReceive(data)
        urlSchemeTask.didFinish()
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {}

    private static func mimeType(for ext: String) -> String {
        switch ext {
        case "html", "htm": return "text/html; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "js", "mjs": return "application/javascript; charset=utf-8"
        case "json", "webmanifest": return "application/json; charset=utf-8"
        case "mp3": return "audio/mpeg"
        case "wav": return "audio/wav"
        case "ttf": return "font/ttf"
        case "otf": return "font/otf"
        case "woff2": return "font/woff2"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "txt": return "text/plain; charset=utf-8"
        default: return "application/octet-stream"
        }
    }
}
