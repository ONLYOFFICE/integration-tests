# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this
project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- The Drupal callback and link key tests follow the module's protection against forged callbacks:
  link keys are signed for their route, the callback acts as the user of its link key rather than
  the users the body names and stops working once a new version is saved, and the saved file is
  taken from Document Server whatever host its URL names. These tests need the module with that
  protection.
- The Drupal form filling tests no longer expect the document key to end with the user id or the
  guest id: the module signs the key with the site secret. They check instead that the key stays
  the same for the same visitor and differs between visitors, and the preview tests check that the
  preview does not reveal the key of the editor.
- The Drupal callback tests expect 502 rather than 400 when Drupal cannot download the saved file
  from Document Server, which retries the callback only on 429 and 5xx. These tests need the
  module with that fix.
- The Drupal editor test for an unsupported format expects 415 rather than 200: the module still
  shows its message, but answers 415, as it does for a media source it does not support. This test
  needs the module with that fix.
- The Drupal callback test for a link of a version that is no longer current expects 409 rather
  than 400. This test needs the module with that change.

### Fixed

- The Drupal stand runs on Drupal 12: it installs the site with core's installer and works with
  both drush 13 and drush 15, the first drush for Drupal 12, which is still a release candidate.

## [0.1.0] - 2026-12-10

### Added

- Playwright E2E tests for the ONLYOFFICE connectors of Alfresco, Confluence, Drupal, Jira,
  Liferay, Mattermost and Nuxeo: shared scenarios are written once against the `HostAdapter`
  interface and run against each system as its own Playwright project.
- A `HostAdapter` for each system, which prepares test data over the system's REST API, opens
  files in the editor, downloads them and waits for them to be saved.
- Shared scenarios: opening the editor, editing and saving docx, xlsx and pptx, view mode for
  a read-only user, concurrent editing, force save, creating a document through the plugin,
  converting legacy formats, and the security of the editor's permissions, of downloads and of
  callbacks.
- Serial settings scenarios (`<system>-settings` projects) that change the plugin's connection
  settings for the whole stand and put them back, and system-specific scenarios for
  Confluence, Drupal, Mattermost and Nuxeo.
- A disposable stand for each run: global setup starts Document Server with a fresh JWT
  secret, detects the host address both the browser and the containers can reach, brings up
  the system's `docker-compose.yml`, installs the plugin build from
  `environments/<system>/artifacts/` and connects it to Document Server; global teardown
  removes it all. Stands are named per run, and `npm run stand:cleanup` removes orphaned ones.
- `EditorPage`, which drives the Docs editor iframe, records the editor config and the
  editor's socket traffic, and signs requests to the host as Document Server does.
- Text extraction from docx, xlsx and pptx to check what was saved.
- `.github/workflows/e2e.yml`, a reusable workflow that plugin repositories call to run the
  tests against their own build.
