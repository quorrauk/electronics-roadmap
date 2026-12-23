fn main() {
    // Naming the app's own commands here means a window can only call them if a capability allows it.
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(
        tauri_build::AppManifest::new().commands(&[
            "gh_device_start",
            "gh_device_poll",
            "lan_listen",
            "lan_reply",
            "lan_exchange",
            "save_download",
        ]),
    ))
    .expect("failed to run tauri-build");
}
