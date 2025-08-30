# 🌦️ Weather App - React Native

A feature-rich weather application built with React Native, showcasing modern mobile development practices and user experience design. Developed for **Ninjas Code**.

![Weather App Banner](https://img.shields.io/badge/React%20Native-61DAFB?style=for-the-badge&logo=react&logoColor=black) ![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)

## 📱 App Light and Dark Mode Screenshots

|                                                  |                                                   |                                                   |                                                   |
| :----------------------------------------------: | :-----------------------------------------------: | :-----------------------------------------------: | :-----------------------------------------------: |
| ![Screenshot 1](assets/screenshots/IMG_2437.PNG) | ![Screenshot 2](assets/screenshots/IMG_2438.PNG)  | ![Screenshot 3](assets/screenshots/IMG_2439.PNG)  | ![Screenshot 4](assets/screenshots/IMG_2440.PNG)  |
| ![Screenshot 5](assets/screenshots/IMG_2441.PNG) | ![Screenshot 6](assets/screenshots/IMG_2442.PNG)  | ![Screenshot 7](assets/screenshots/IMG_2443.PNG)  | ![Screenshot 8](assets/screenshots/IMG_2444.PNG)  |
| ![Screenshot 9](assets/screenshots/IMG_2445.PNG) | ![Screenshot 10](assets/screenshots/IMG_2446.PNG) | ![Screenshot 11](assets/screenshots/IMG_2447.PNG) | ![Screenshot 12](assets/screenshots/IMG_2448.PNG) |

## ✨ Features

- 🔍 **City Search** - Search for any city and get instant weather information
- 📊 **Weather Details** - Temperature, humidity, wind speed, and weather conditions
- 🌡️ **Unit Toggle** - Switch between Celsius and Fahrenheit
- ⭐ **Favorites** - Save and manage your favorite cities
- 📝 **Recent Searches** - Quick access to previously searched cities
- 🌙 **Auto Light/Dark Mode** - Automatically switches based on time of day
- 📡 **Offline Mode** - Access cached weather data without internet
- 📍 **Current Location** - Get weather for your current location using GPS
- 🌈 **Dynamic Backgrounds** - Color themes change based on weather conditions
- ✨ **Smooth Animations** - Micro-interactions and transitions
- 📱 **Responsive Design** - Optimized for all screen sizes

## Note

- Weather Api are Hard coded for testing purpose 

## 🛠️ Tech Stack

- **Frontend:** React Native with Expo
- **Navigation:** React Navigation 6
- **State Management:** Context API
- **Storage:** AsyncStorage
- **Styling:** StyleSheet with dynamic theming

## 🚀 Quick Start

### Prerequisites

- Node.js (v14+)
- Expo CLI (`npm install -g expo-cli`)

### Installation

```bash
npm install
expo start
```

### Setup JSON Server (for local API)

```bash
npm install -g json-server
json-server --watch data/weatherData.json --port 3001
```

## 📱 Usage

1. **Search for a City** - Enter city name to get weather info
2. **Add to Favorites** - Tap star icon to save cities
3. **Switch Units** - Toggle between °C/°F in settings
4. **Current Location** - Get weather for your GPS location
5. **Offline Access** - Previously searched cities remain accessible

## 🎨 Design

- **Weather-based themes** - Colors adapt to weather conditions
- **Smooth animations** - Micro-interactions throughout the app
- **Responsive layout** - Optimized for all screen sizes
- **Auto dark mode** - Switches based on time of day

## 🔧 Development

```bash
# Run tests
npm test

# Build for production
expo build:android
expo build:ios
```

## 🙏 Acknowledgments

- Weather icons: React Native Vector Icons
- Special thanks to Ninjas Code for project requirements
- Expo team for the excellent development platform

**⭐ If you found this project helpful, please give it a star!**

Made with ❤️ for Ninjas Code
