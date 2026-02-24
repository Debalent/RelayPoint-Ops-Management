/**
 * index.js — RelayPoint Expo entry point
 *
 * On web:   Expo Metro serves this via @expo/metro-runtime.
 *           ReactDOM.createRoot is handled internally by registerRootComponent.
 * On native: registerRootComponent calls AppRegistry.registerComponent.
 */
import '@expo/metro-runtime'; // Required for Metro web HMR / static export
import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);
