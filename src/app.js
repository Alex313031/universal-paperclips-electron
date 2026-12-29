const { app, BrowserWindow, dialog, Menu, nativeTheme } = require('electron');
const electronLog = require('electron-log');
// electron-context-menu 4.x is ESM-only. require() of an ES module returns its
// namespace object, so the function itself is the default export.
const contextMenu = require('electron-context-menu').default;
const path = require('path');
// electron-store 11.x is ESM-only too, see above.
const Store = require('electron-store').default;

// Preferences, kept in config.json in the app's user data directory
const store = new Store();

// Initialize Electron remote module
require('@electron/remote/main').initialize();

// Restrict main.log size to 100Kb
electronLog.transports.file.maxSize = 1024 * 100;

// Get app details from package.json
const appName = app.getName();
const appVersion = app.getVersion();
// Export Electron versions
const electronVer = process.versions.electron;
const chromeVer = process.versions.chrome;
const nodeVer = process.versions.node;
const v8Ver = process.versions.v8;

// Globally export what OS we are on
//const isLinux = process.platform === 'linux';
const isWin = process.platform === 'win32';
const isMac = process.platform === 'darwin';

// Whether the game is shown with all its colors inverted
let dark_mode = store.get('dark_mode', false) === true;
// Inverting the root element inverts everything drawn in the page, images and
// the battle canvas included. The background is given because the page has
// none of its own, and there would be nothing to invert.
const darkModeCSS = 'html { background-color: #ffffff; filter: invert(1); }';
// What insertCSS() gave for the style sheet, to remove it again. null when it
// is not in the page.
let darkModeKey = null;

// Makes what the system draws for the app match dark_mode: the menu bar, the
// menus, the dialogs and, where the system has one, the dark title bar.
// Either 'dark' or 'light', never 'system', so that the two always agree
// with the page whatever the system's own theme is.
function applyNativeTheme() {
  nativeTheme.themeSource = dark_mode ? 'dark' : 'light';
}
applyNativeTheme();

// Makes the page in |contents| match dark_mode.
async function applyDarkMode(contents) {
  if (contents.isDestroyed()) {
    return;
  }
  try {
    if (dark_mode && darkModeKey === null) {
      // Taken before the await, so that two calls in a row insert it once.
      darkModeKey = contents.insertCSS(darkModeCSS);
      await darkModeKey;
    } else if (!dark_mode && darkModeKey !== null) {
      const key = await darkModeKey;
      darkModeKey = null;
      await contents.removeInsertedCSS(key);
    }
  } catch (err) {
    darkModeKey = null;
    electronLog.error('Could not change the theme: ' + err);
  }
}

// Asks before the game is closed by |action| ('Quit' or 'Relaunch'): the game
// saves itself every few seconds, not at the moment it is closed. Returns
// true to go ahead.
function confirmClose(action) {
  const options = {
    type: 'question',
    title: action + ' Universal Paperclips',
    message: action + ' Universal Paperclips?',
    detail: 'Progress since the last save will be lost.',
    buttons: [action, 'Cancel'],
    defaultId: 1,
    cancelId: 1,
    noLink: true
  };
  const parent = BrowserWindow.getFocusedWindow();
  const choice = parent ? dialog.showMessageBoxSync(parent, options) : dialog.showMessageBoxSync(options);
  return choice === 0;
}

async function createWindow() {
  const mainWindow = new BrowserWindow({
    title: 'Universal Paperclips',
    resizable: true,
    maximizable: true,
    width: 1024,
    height: 900,
    useContentSize: true,
    icon: isWin ? path.join(__dirname, 'icon.ico') : path.join(__dirname, 'icon64.png'),
    webPreferences: {
      nodeIntegration: false,
      nodeIntegrationInWorker: false,
      experimentalFeatures: true,
      webviewTag: true,
      devTools: true
    }
  });
  // A page that has just loaded has no inserted style sheet.
  mainWindow.webContents.on('dom-ready', () => {
    darkModeKey = null;
    applyDarkMode(mainWindow.webContents);
  });
  // Run again when dark mode is toggled: a menu item's label cannot be changed
  // once the menu is built.
  const setMenu = () => Menu.setApplicationMenu(Menu.buildFromTemplate([
  {
    role: 'fileMenu',
    label: 'Game',
    submenu: [
      {
        label: dark_mode ? 'Light Mode' : 'Dark Mode',
        click() {
          dark_mode = !dark_mode;
          store.set('dark_mode', dark_mode);
          electronLog.info('Dark mode ' + (dark_mode ? 'on' : 'off'));
          applyNativeTheme();
          applyDarkMode(mainWindow.webContents);
          setMenu();
        }
      },
      { type: 'separator' },
      {
        label: 'Relaunch',
        click() {
          if (!confirmClose('Relaunch')) {
            return;
          }
          electronLog.warn('Restarting App...');
          app.relaunch();
          app.quit();
        }
      },
      {
        label: 'Quit',
        accelerator: 'CmdOrCtrl+Q',
        click() {
          if (confirmClose('Quit')) {
            app.quit();
          }
        }
      }
    ]
  },
  {
    role: 'editMenu',
    label: 'Edit',
    submenu: [
      { role: 'undo' },
      { role: 'redo' },
      { type: 'separator' },
      { role: 'cut' },
      { role: 'copy' },
      { role: 'paste' },
      { role: 'pasteandmatchstyle' },
      { role: 'delete' },
      { type: 'separator' },
      { role: 'selectall' }
    ]
  },
  {
    role: 'viewMenu',
    label: 'View',
    submenu: [
      { role: 'reload' },
      {
        label: 'Reload F5',
        accelerator: 'F5',
        visible: false,
        acceleratorWorksWhenHidden: true,
        click(item, focusedWindow) {
          if (focusedWindow) focusedWindow.webContents.reload();
        }
      },
      { role: 'forceReload' },
      { role: 'toggleDevTools' },
      {
        label: 'Open Electron DevTools',
        accelerator: isMac ? 'CmdorCtrl+Shift+F12' : 'F12',
        click(item, focusedWindow) {
          if (focusedWindow) focusedWindow.webContents.openDevTools({ mode: 'detach' });
        }
      },
      { type: 'separator' },
      { role: 'resetZoom' },
      { role: 'zoomIn' },
      { role: 'zoomOut' },
      { type: 'separator' },
      { role: 'togglefullscreen' }
    ]
  },
  {
    role: 'help',
    label: 'About',
    submenu: [
      { label: 'Universal Paperclips v' + app.getVersion(), enabled: false },
      {
        label: 'Created by Alex313031',
        click() {
          new BrowserWindow({ width: 1024, height: 768, useContentSize: true }).loadURL('https://github.com/Alex313031/universal-paperclips-electron#readme');
        }
      },
      { type: 'separator' },
      {
        label: 'View Humans.txt',
        accelerator: 'CmdorCtrl+Alt+Shift+H',
        click() {
          const humansWindow = new BrowserWindow({
            width: 402,
            height: 452,
            useContentSize: true,
            autoHideMenuBar: true,
            title: 'humans.txt',
            darkTheme: true
          });
          humansWindow.loadFile(path.join(__dirname, 'humans.txt'));
          electronLog.info('Opened humans.txt :)');
        }
      },
      {
        label: 'View License',
        accelerator: 'CmdorCtrl+Alt+Shift+L',
        click() {
          const licenseWindow = new BrowserWindow({
            width: 532,
            height: 632,
            useContentSize: true,
            autoHideMenuBar: true,
            title: 'License',
            darkTheme: true
          });
          licenseWindow.loadFile(path.join(__dirname, 'license.md'));
          electronLog.info('Opened license.md');
        }
      },
      {
        label: 'About App',
        accelerator: 'CmdorCtrl+Alt+A',
        click() {
          const aboutWindow = new BrowserWindow({
            width: 360,
            height: 332,
            useContentSize: true,
            autoHideMenuBar: true,
            skipTaskbar: true,
            title: 'About App',
            icon: isWin ? path.join(__dirname, 'icon.ico') : path.join(__dirname, 'icon64.png'),
            darkTheme: true,
            webPreferences: {
              nodeIntegration: false,
              nodeIntegrationInWorker: false,
              contextIsolation: false,
              sandbox: false,
              experimentalFeatures: true,
              webviewTag: true,
              devTools: true,
              preload: path.join(__dirname, 'preload.js')
            }
          });
          require('@electron/remote/main').enable(aboutWindow.webContents);
          aboutWindow.loadFile(path.join(__dirname, 'about.html'));
          electronLog.info('Opened about.html');
        }
      }
    ]
  }
  ]));
  setMenu();

  // Load the index.html of the app.
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

contextMenu({
  // Chromium context menu defaults
  showSelectAll: true,
  showCopyImage: true,
  showCopyImageAddress: true,
  showSaveImageAs: true,
  showCopyVideoAddress: true,
  showSaveVideoAs: true,
  showCopyLink: true,
  showSaveLinkAs: true,
  showInspectElement: true,
  showLookUpSelection: true,
  showSearchWithGoogle: false,
  prepend: (defaultActions, parameters) => [
  {
    label: 'Open Link in New Window',
    // Only show it when right-clicking a link
    visible: parameters.linkURL.trim().length > 0,
    click: () => {
      const toURL = parameters.linkURL;
      const linkWin = new BrowserWindow({
        title: 'New Window',
        width: 1024,
        height: 700,
        useContentSize: true,
        darkTheme: true,
        webPreferences: {
          nodeIntegration: false,
          nodeIntegrationInWorker: false,
          experimentalFeatures: true,
          devTools: true
        }
      });
      linkWin.loadURL(toURL);
      electronLog.info('Opened Link in New Window');
    }
  },
  {
    label: "Search with Google",
    // Only show it when right-clicking text
    visible: parameters.selectionText.trim().length > 0,
    click: () => {
      const queryURL = `${encodeURIComponent(parameters.selectionText)}`
      const searchURL = `https://google.com/search?q=${encodeURIComponent(parameters.selectionText)}`;
      const searchWin = new BrowserWindow({
        width: 1024,
        height: 700,
        useContentSize: true,
        darkTheme: true,
        webPreferences: {
          nodeIntegration: false,
          nodeIntegrationInWorker: false,
          experimentalFeatures: true,
          devTools: true
        }
      });
      searchWin.loadURL(searchURL);
      electronLog.info('Searched for "' + queryURL + '" on Google');
    }
  },
  {
    label: 'Open Image in New Window',
    // Only show it when right-clicking an image
    visible: parameters.mediaType === 'image',
    click: () => {
      const imgURL = parameters.srcURL;
      const imgTitle = imgURL.substring(imgURL.lastIndexOf('/') + 1);
      const imgWin = new BrowserWindow({
        title: imgTitle,
        useContentSize: true,
        darkTheme: true,
        webPreferences: {
          nodeIntegration: false,
          nodeIntegrationInWorker: false,
          experimentalFeatures: true,
          devTools: true
        }
      });
      imgWin.loadURL(imgURL);
      electronLog.info('Opened Image in New Window');
    }
  },
  {
    label: 'Open Video in New Window',
    // Only show it when right-clicking a video
    visible: parameters.mediaType === 'video',
    click: () => {
      const vidURL = parameters.srcURL;
      const vidTitle = vidURL.substring(vidURL.lastIndexOf('/') + 1);
      const vidWin = new BrowserWindow({
        title: vidTitle,
        useContentSize: true,
        darkTheme: true,
        webPreferences: {
          nodeIntegration: false,
          nodeIntegrationInWorker: false,
          experimentalFeatures: true,
          devTools: true
        }
      });
      vidWin.loadURL(vidURL);
      electronLog.info('Popped out Video');
    }
  }]
});

app.whenReady().then(async() => {
  createWindow();
});

electronLog.info('Welcome to ' + appName + ' v' + appVersion);
electronLog.info('Electron Version: ' + [ electronVer ]);
electronLog.info('Chromium Version: ' + [ chromeVer ]);
electronLog.info('NodeJS Version: ' + [ nodeVer ]);
electronLog.info('V8 Version: ' + [ v8Ver ]);

app.commandLine.appendSwitch('enable-quic');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
