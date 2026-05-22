# eRPG Foundry

Foundry VTT module that opens eRPG inside a Foundry window and uses eRPG embedded login pairing.

## Install

Use this manifest URL in Foundry's module installer:

```text
https://github.com/arkanus-app/erpg-foundry/releases/latest/download/module.json
```

## Development

1. Copy or symlink this folder into your Foundry `Data/modules` directory.
2. Enable the `eRPG` module in a world.
3. Use the `eRPG URL` client setting to point at a local app, for example `http://localhost:5173`.

The module always opens `/dashboard?embedded_client=foundry` on the configured base URL.

## Release

Create a tag like `v0.1.0`. The GitHub Actions workflow validates `module.json`, creates `erpg-foundry.zip`, and uploads both `module.json` and the ZIP to the release.

## License

GPL-3.0-only. See `LICENSE`.
