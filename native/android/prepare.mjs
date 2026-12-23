// Finishes the Android project that "tauri android init" generates (native/src-tauri/gen/android, not in git):
// our MainActivity, the permissions the app needs, dark system bars, and release signing.
// Run from native/: npm run android:init   (it runs this too). Safe to run again.
import fs from "node:fs";
import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/i, "$1"));
const gen = path.join(here, "../src-tauri/gen/android/app");
const edit = (file, pairs) => {
  const f = path.join(gen, file); let s = fs.readFileSync(f, "utf8");
  for (const [mark, from, to] of pairs) {
    if (s.includes(mark)) continue;
    if (!s.includes(from)) throw new Error(`${file}: couldn't find "${from}". The Tauri template has changed; update native/android/prepare.mjs.`);
    s = s.replace(from, to);
  }
  fs.writeFileSync(f, s);
};
for (const f of ["MainActivity.kt", "Voice.kt"]) fs.copyFileSync(path.join(here, f), path.join(gen, "src/main/java/io/github/quorrauk/sparkbench", f));
// Release builds drop code that looks unused; the page calls these by name.
fs.writeFileSync(path.join(gen, "sparkbench.pro"), "-keepclassmembers class io.github.quorrauk.sparkbench.Voice { @android.webkit.JavascriptInterface <methods>; }\n");
edit("src/main/AndroidManifest.xml", [["CAMERA", `<uses-permission android:name="android.permission.INTERNET" />`, `<uses-permission android:name="android.permission.INTERNET" />
    <!-- Hearing your PC on home Wi-Fi (device sync) -->
    <uses-permission android:name="android.permission.CHANGE_WIFI_MULTICAST_STATE" />
    <!-- The parts scanner -->
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <!-- Finding the phone's voices (read aloud) -->
    <queries><intent><action android:name="android.intent.action.TTS_SERVICE" /></intent></queries>`]]);
edit("build.gradle.kts", [
  // Android 17 asks apps that target it for a separate "local network" permission. Stay on 36 until the app asks for it.
  ["targetSdk = 36", "targetSdk = 37", "targetSdk = 36"],
  // The key lives outside the repo: SPARKBENCH_KEYSTORE is a path to a .p12/.pfx file.
  ["SPARKBENCH_KEYSTORE", "    buildTypes {\n", `    signingConfigs {
        create("release") {
            System.getenv("SPARKBENCH_KEYSTORE")?.let {
                storeFile = file(it)
                storeType = "PKCS12"
                storePassword = System.getenv("SPARKBENCH_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("SPARKBENCH_KEY_ALIAS")
                keyPassword = System.getenv("SPARKBENCH_KEYSTORE_PASSWORD")
            }
        }
    }
    buildTypes {
`],
  [`signingConfigs.getByName("release")`, `        getByName("release") {\n`, `        getByName("release") {
            if (System.getenv("SPARKBENCH_KEYSTORE") != null) signingConfig = signingConfigs.getByName("release")
`]
]);
for (const d of ["values", "values-night"]) edit(`src/main/res/${d}/themes.xml`, [["windowLightStatusBar", "</style>", `    <item name="android:windowBackground">@android:color/black</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>`]]);
console.log("Android project ready");
