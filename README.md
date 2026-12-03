<p align="center">
  <img src="https://raw.githubusercontent.com/Alex313031/universal-paperclips-electron/main/Logo.png" width="200">
</p>

<div align="center">
  <h1>Universal Paperclips! - Electron App</h1>
  This is an Electron port of the original <a href="https://en.wikipedia.org/wiki/Universal_Paperclips">Universal Paperclips game</a> by New York University's <a href="https://www.franklantz.net/about-1">Frank Lantz</a>.
  <br/>
  There is also the original <a href="https://www.decisionproblem.com/paperclips/index.html">Web version</a>, as well as <a href="https://apps.apple.com/us/app/universal-paperclips/id1300634274">iOS</a> and <a href="https://play.google.com/store/apps/details?id=com.everybodyhouse.paperclipsuniquetest">Android</a> versions, made by Lantz.
  <br/>
  To support Frank, you can buy some of his nice merch <a href="https://universal-paperclips.creator-spring.com/">Here</a>.
  <br/>
  The code in the <strong>//src</strong> directory is a fork of this offline port: <a target="_blank" rel="noopener" href="https://github.com/stignarnia/UniversalPaperclipsButSaves">UniversalPaperclipsButSaves</a>
</div>

## Screenshot
![Game UI](assets/screenshot.png)

_The game's main user interface_

# Installation

## Windows

There are .exe installers, and portable .zips in [Releases](https://github.com/Alex313031/universal-paperclips-electron/releases).

## Linux

There are .deb and .rpm installers, .AppImages, and portable .zips in [Releases](https://github.com/Alex313031/universal-paperclips-electron/releases).

## MacOS

There are no prebuilt packages yet, but it can be built from source on a Mac with `npm run distMac`.

# Developing/Building

Requires Node.js 22 or newer. It is recommended to use [nvm](https://github.com/nvm-sh/nvm) for installing/managing node versions.
Use npm; the lockfiles and scripts are set up for it.

```bash
git clone https://github.com/Alex313031/universal-paperclips-electron.git
cd universal-paperclips-electron
nvm install # Only use if you are using nvm
npm install # Install needed npm deps
npm run start # Run the app from source
npm run dev # Run it with logging to a file
npm run lint # Run eslint and stylelint
npm run build # Make an unpacked build in dist/ for this OS
npm run distWin # Make Windows packages, x64 and ia32
npm run distLinux # Make Linux packages
npm run distMac # Make macOS packages, x64 and arm64
```

## Documentation

See [Docs](https://github.com/Alex313031/universal-paperclips-electron/tree/main/docs#readme)

## TODO

See [TODO.txt](TODO.txt)

## Thanks

A huge thanks to the following people for making this project possible:

- [Frank Lantz](https://www.franklantz.net/): The original creator of the game.
- [stignarnia](https://github.com/stignarnia): Creator of the offline version on which this is based.
- Oscar Beaumont's [ElectronPlayer](https://github.com/oscartbeaumont/ElectronPlayer): Of which I made a fork called [Quark-Player](https://github.com/Alex313031/quark-player), the code of which I used as a boilerplate for making this app.
