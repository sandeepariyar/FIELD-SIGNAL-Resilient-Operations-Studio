# Field Signal · Environmental monitor

Kotlin implementations of the same offline and recovery scenario. Fictional data only. No account, device connection or network service required.

## Android

Open this directory in Android Studio with JDK 21, Gradle 9.3.1 and Android SDK 36. Run gradle :app:assembleDebug :app:testDebugUnitTest or launch the app module. ReplayTest drives all three simulated stations on Robolectric API 34. To record the first station, pass -Pframes=ABSOLUTE_DIRECTORY with an existing writable directory. No physical device testing is implied.

## Desktop

With JDK 21 and kotlinc on PATH, run from this directory.

    kotlinc app/src/main/java/Reading.kt desk/Desktop.kt -include-runtime -d Signal.jar
    java -jar Signal.jar

Create a public directory and run java -jar Signal.jar --test for twelve state checks and four headless Swing captures.

## What to check

At Hietasaari the reading is 68%. Disconnect advances the clock six minutes. Reconnect restores the link while retaining the sample timestamp. Receive sample updates the reading to 64%. Reset returns the scenario to 12:24. All three station histories share the same simulated clock.

## Usability study plan

Ask participants to identify the last measurement time, explain when a reading becomes current, then switch stations. Observe whether anyone interprets a restored connection as a new measurement. Record time, errors and confidence and iterate before field use. No participant results are claimed.
