const { app, BrowserWindow, protocol, net, dialog } = require('electron'); const path = require('path');
const { pathToFileURL } = require('url');

const root = path.join(__dirname, 'dist');

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }
]);

app.whenReady().then(() => {
  protocol.handle('app', (request) => {
    let file = decodeURIComponent(new URL(request.url).pathname);
    if (file.endsWith('/')) file += 'index.html';
    const full = path.join(root, file);
    if (!full.startsWith(root + path.sep)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(full).toString());
  });

  const win = new BrowserWindow({ width: 1400, height: 900, autoHideMenuBar: true });
  win.webContents.on('will-prevent-unload', (event) => {
    const choice = dialog.showMessageBoxSync(win, {
      type: 'question',
      buttons: ['Stay', 'Close anyway'],
      defaultId: 0,
      cancelId: 0,
      message: 'Close FreazyKam? Unsaved changes may be lost.'
    });
    if (choice === 1) event.preventDefault(); // allows the window to close
  });
  win.loadURL('app://freazykam/app/index.html');
});

app.on('window-all-closed', () => app.quit());
