plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "eu.euroboerse27.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "eu.euroboerse27.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 15
        versionName = "2.3.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            // Sign release builds with debug key by default so the APK is directly installable from GitHub Releases
            signingConfig = signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.11.0")
}
