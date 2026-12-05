<div align="center">

# 💰 AI Finance Tracker

<img src="./assets/icon.png" alt="App Icon" width="120" height="120" />

![React Native](https://img.shields.io/badge/React_Native-0.73-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![License](https://img.shields.io/badge/License-MIT-green)

*A smart personal finance tracker with AI-powered transaction categorization*

</div>

## 📖 Description

AI Finance Tracker is a modern React Native mobile application that helps users manage their personal finances with intelligent features. The app uses machine learning to automatically categorize transactions, provides monthly balance tracking, and supports data export/import functionality.

### Key Features

- **🤖 AI-Powered Transaction Categorization**: Automatically categorizes transactions using TF-IDF machine learning model
- **📊 Monthly Balance Tracking**: Track income, expenses, and balance for each month
- **💾 CSV Export/Import**: Export transactions and monthly balances to CSV, and import transaction data
- **🌍 Internationalization**: Support for English and Bahasa Indonesia languages
- **📱 Modern UI**: Clean, intuitive interface with bottom navigation
- **🔒 Offline Mode**: Works offline with local ML model
- **📅 Transaction Date Editing**: Edit transaction dates with a date picker

## 🚀 Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

## 📋 Upcoming Features

The following features are planned for future releases:

- **📈 Analytics Dashboard**: Detailed spending analytics with charts and graphs
- **🎯 Budget Management**: Set and track monthly budgets for different categories
- **🔔 Notifications**: Reminders for bill payments and budget alerts
- **🏦 Bank Integration**: Connect to bank accounts for automatic transaction import
- **📤 Multi-format Export**: Export to PDF, Excel, and other formats
- **🔐 Biometric Authentication**: Fingerprint/Face ID for secure access
- **🌐 More Languages**: Support for additional languages
- **📊 Reports**: Generate financial reports with custom date ranges
- **💳 Multi-currency Support**: Track transactions in multiple currencies
- **☁️ Cloud Sync**: Sync data across multiple devices

## 🛠️ Tech Stack

- **React Native**: Mobile app framework
- **TypeScript**: Type-safe JavaScript
- **@op-engineering/op-sqlite**: SQLite database for local storage
- **@react-native-community/datetimepicker**: Date and time picker
- **@react-native-documents/picker**: Document picker for file selection
- **react-native-fs**: File system access
- **i18next**: Internationalization framework
- **react-native-safe-area-context**: Safe area handling
- **react-native-gesture-handler**: Gesture handling

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Credits

This project was created with assistance from **Vibe Coding AI**.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](../../issues).

## 📞 Support

If you have any questions or need help, please open an issue on the GitHub repository.

---

<div align="center">

Made with ❤️ by Vibe Coding AI

</div>
