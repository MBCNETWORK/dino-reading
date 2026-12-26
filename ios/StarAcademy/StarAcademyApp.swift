import SwiftUI
import AVFoundation

@main
struct StarAcademyApp: App {
    init() {
        configureAudioSession()
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
                .ignoresSafeArea()
                .preferredColorScheme(.dark)
        }
    }

    private func configureAudioSession() {
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try session.setActive(true)
        } catch {
            // Audio session fallback: WebView audio still attempts normal playback
        }
    }
}

struct ContentView: View {
    var body: some View {
        ZStack {
            Color(red: 0x1b / 255.0, green: 0x2a / 255.0, blue: 0x6b / 255.0)
                .ignoresSafeArea()
            StarAcademyWebView()
                .ignoresSafeArea()
        }
        .statusBarHidden(false)
    }
}
