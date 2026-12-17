// Sparkbench native shell. The whole app is the web code in ../app; this only
// opens a window, and lets links open in the system browser. No other native
// access is granted (see capabilities/default.json).
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .run(tauri::generate_context!())
        .expect("error while running Sparkbench");
}
