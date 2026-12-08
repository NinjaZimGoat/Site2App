# Site2App — GitHub Actions website-to-APK builder

Builds an Android APK that opens a **live HTTPS website** in Android WebView. It does not create an offline snapshot.

## Architecture
Titanium Browser extension → GitHub workflow_dispatch → GitHub Actions compiles APK → download artifact → Android installer.

## GitHub setup
1. Upload all files/folders from this project to the root of `NinjaZimGoat/Site2App`, preserving paths, and commit to `main`.
2. Ensure GitHub Actions are enabled in repository Settings → Actions → General.
3. Create a fine-grained personal access token limited to this repository. Grant **Actions: Read and write**, **Contents: Read-only**, **Metadata: Read-only**.
4. Install the `extension/` folder in Titanium if it supports loading unpacked Manifest V2 extensions.
5. Open extension settings and save the owner, repo, branch, workflow filename and token.

The token is stored in the extension's `chrome.storage.local` on this device and sent only to `api.github.com`. Treat it like a password; revoke it if your phone is lost. Never commit it or share it.

## Use
1. Open an HTTPS website in Titanium and tap Site2App.
2. Enter the app name and a package ID such as `com.example.mywebsite`.
3. Tap Build APK. The extension starts the GitHub Actions workflow and opens its Actions page.
4. Wait for the workflow to finish. Open the run, download the `site2app-apk` artifact, extract the APK, then install it. Android requires you to approve installation.

## Limitations
- GitHub Actions cannot silently install the APK on your phone.
- This is a WebView wrapper, not a full native conversion. Some sites block WebViews or depend on DRM, browser-only APIs, passkeys, or other features that may not work.
- It creates a debug-signed APK for personal testing. Production distribution requires a release signing key stored as GitHub Actions secrets.
- Test compatibility in Titanium; Android browser forks can differ in extension support.
