# How to Log Native Errors (Android)

If you are using an Android Emulator or Device:

1.  **Install Android Platform Tools** (if not already installed with Android Studio).
2.  Open a new terminal window.
3.  Run the following command to stream error logs:
    ```bash
    adb logcat *:E
    ```
4.  Launch the app in Expo Go.
5.  Watch the terminal for "FATAL EXCEPTION" or "AndroidRuntime" errors. This will show the exact line causing the crash.
