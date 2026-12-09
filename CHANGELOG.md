# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.2] - 2026-12-09

### Added
- Transaction summary footer in TransactionsScreen
  - Displays total income, total expense, and net balance
  - Summary updates based on filtered transactions
  - Styled with income/expense color coding
- Localization strings for summary labels in English and Indonesian

### Changed
- iOS bundle identifier updated to com.yosuayerikho.aifinancetracker
- Added development team identifier for iOS build configuration
- Updated app version to 0.1.2 in SettingsScreen

## [0.1.1] - 2026-12-08

### Added
- Full localization support for English and Indonesian languages
  - Translated HomeScreen, AddTransactionScreen, TransactionsScreen
  - Translated BalanceCard, Header, QuickActions components
  - Translated FeatureNotImplementedModal
  - Translated bottom navigation labels
- Empty state for transactions in HomeScreen when no transactions exist
- Loading animation with rotating spinner and pulsing effects in App.tsx
- Date range filter for TransactionsScreen
  - Preset ranges: All Time, This Month, Last Month, Last 7 Days, Last 30 Days
  - Custom date range selection with native date picker
  - Filter button shows active state when filter is applied
  - Flexible date calculation (handles flipped dates)
- App icon for iOS and Android platforms
- MIT LICENSE file
- Updated README.md with project description, features, tech stack, and credits
- Version constant in SettingsScreen for easy modification

### Changed
- Removed Expo dependencies and configurations
- Cleaned up Android build configuration
- Updated Android manifest intent filters
- Simplified MainActivity and MainApplication for standard React Native setup

### Fixed
- Bottom navigation active state and label translation
- Date filter preset button active states (7 days and 30 days)
- TypeScript errors with Easing functions in loading animation

## [0.1.0] - Initial Release

### Added
- Initial project setup with React Native
- Database setup with SQLite
- Transaction management (add, edit, delete)
- Category management
- AI-powered transaction prediction (offline/online modes)
- Balance tracking
- Basic navigation structure
- Settings screen with language and app mode options




