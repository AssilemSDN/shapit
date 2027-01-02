# Changelog

## [0.5.0](https://github.com/AssilemSDN/shapit/compare/v0.4.0...v0.5.0) (2027-01-02)


### Features

* add local plugins support with custom rules ([#55](https://github.com/AssilemSDN/shapit/issues/55)) ([5b04db5](https://github.com/AssilemSDN/shapit/commit/5b04db54ab99500ca0c92dc63c9dfc2103cb64e0))
* **source:** add directory source ([#52](https://github.com/AssilemSDN/shapit/issues/52)) ([a4224c5](https://github.com/AssilemSDN/shapit/commit/a4224c554ad6323407b02c03c069bc90cd6ebc5d))

## [0.4.0](https://github.com/AssilemSDN/shapit/compare/v0.3.0...v0.4.0) (2026-12-14)


### Features

* add content rule ([#47](https://github.com/AssilemSDN/shapit/issues/47)) ([d8d09d8](https://github.com/AssilemSDN/shapit/commit/d8d09d85bc0e551f4c88649edac8aaa8bc3c3bbc))

## [0.3.0](https://github.com/AssilemSDN/shapit/compare/v0.2.1...v0.3.0) (2026-11-27)


### ⚠ BREAKING CHANGES

* Structure rules no longer dereference final symbolic links. Symlinks no longer satisfy `kind: file` or `kind: directory`. Use `kind: symlink` to explicitly match symbolic links, or `kind: any` to check their existence.

### Bug Fixes

* prevent symlink path escapes ([#38](https://github.com/AssilemSDN/shapit/issues/38)) ([96fd565](https://github.com/AssilemSDN/shapit/commit/96fd5658dd53eabf75185ca894528491824e88a1))

## [0.2.1](https://github.com/AssilemSDN/shapit/compare/v0.2.0...v0.2.1) (2026-11-05)


### Bug Fixes

* **cli:** return exit code 2 for command usage errors ([#32](https://github.com/AssilemSDN/shapit/issues/32)) ([543058d](https://github.com/AssilemSDN/shapit/commit/543058de555a8a6562238941c4bbd2dc20ae9ed4))
* improve error handling and CLI robustness ([#34](https://github.com/AssilemSDN/shapit/issues/34)) ([0d7b7aa](https://github.com/AssilemSDN/shapit/commit/0d7b7aae52ddc6c8c18a4d2dfaa82b01a40d03f5))

## [0.2.0](https://github.com/AssilemSDN/shapit/compare/v0.1.1...v0.2.0) (2026-10-31)


### Features

* **audit:** support dynamic rule definition ([#24](https://github.com/AssilemSDN/shapit/issues/24)) ([f0969ee](https://github.com/AssilemSDN/shapit/commit/f0969eec7332bb3e2f68b75bda99d9c16a3240db))
* **cli:** add project initialization command ([#29](https://github.com/AssilemSDN/shapit/issues/29)) ([cc3aca4](https://github.com/AssilemSDN/shapit/commit/cc3aca49de56a6f7795483adbdd8176c1f0012cf))

## [0.1.1](https://github.com/AssilemSDN/shapit/compare/v0.1.0...v0.1.1) (2026-10-26)


### Bug Fixes

* **deps:** update lockfile to resolve security vulnerability ([#25](https://github.com/AssilemSDN/shapit/issues/25)) ([c37b21d](https://github.com/AssilemSDN/shapit/commit/c37b21d71055155e6435af649ec0f5387f9281a9))

## [0.1.0](https://github.com/AssilemSDN/shapit/compare/shapit-v0.0.1...shapit-v0.1.0) (2026-10-19)


### Features

* **api:** expose programmatic API and update CLI architecture ([8bf8ecb](https://github.com/AssilemSDN/shapit/commit/8bf8ecbe2cee08aec792e6fe2cc68de5055eee5d))
* **cli:** Add audit CLI command ([1515f8e](https://github.com/AssilemSDN/shapit/commit/1515f8e5af4f62f51a0a61806aa75541bc12ae5b))
* **config:** introduce configuration v1 and structure rules ([#12](https://github.com/AssilemSDN/shapit/issues/12)) ([83bad4c](https://github.com/AssilemSDN/shapit/commit/83bad4ce11399efe907133ed9c22769427195aa1))
* **rule:** add simple structure rule type ([301ac35](https://github.com/AssilemSDN/shapit/commit/301ac356c9772fedd6cc2ee4c8c28fcc0e1115f9))


### Bug Fixes

* include rule ID in validation errors ([#14](https://github.com/AssilemSDN/shapit/issues/14)) ([280073d](https://github.com/AssilemSDN/shapit/commit/280073d9634b0fba2c11ee43d41fb6976504799d))
