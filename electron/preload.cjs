const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // You can add more IPC methods here as needed
  platform: process.platform,
  versions: process.versions,
  
  // Example: Send messages to main process
  // sendMessage: (message) => ipcRenderer.invoke('send-message', message),
  
  // Example: Listen for messages from main process
  // onMessage: (callback) => ipcRenderer.on('message', callback),
  
  // Remove listener
  // removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});

// Prevent the renderer process from accessing Node.js APIs
delete window.require;
delete window.exports;
delete window.module;