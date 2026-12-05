# Browser-Tests als Pflicht-Gate (EHS-2387)

Entscheidung von EOS: Die Workflow-Dateien liegen außerhalb des Worker-Scopes und werden hier nicht geändert. Die Schritte stehen als Vorlage für die manuelle Übernahme durch den Owner in `.github/workflows/ci.yml` und `.github/workflows/release.yml`. Bis dahin ist das Gate nicht aktiv.

Entscheidung von EOS: Die Workflows führen bisher kein `npm ci` aus. Der Browser-Test braucht `@playwright/test` und `@axe-core/playwright` (Devdependencies), daher kommt `npm ci` vor dem Browser-Schritt. `package.json` und `package-lock.json` bleiben unverändert.

## ci.yml

Nach `npm test` einfügen. `npm pack --dry-run` bleibt der letzte Schritt und unverändert.

```yaml
      - run: npm test
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run test:browser
      - if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: browser-test-report
          path: |
            playwright-report
            test-results
          if-no-files-found: ignore
      - run: npm pack --dry-run
```

## release.yml

Nach `npm test` und vor `npm install -g npm@11` einfügen. Die Schritte stehen vor `npm stage publish` und vor dem Tag-Schritt: Bei rotem Browser-Test wird weder vorbereitet noch getaggt.

```yaml
      - if: steps.version.outputs.new == 'true'
        run: npm test
      - if: steps.version.outputs.new == 'true'
        run: npm ci
      - if: steps.version.outputs.new == 'true'
        run: npx playwright install --with-deps chromium
      - if: steps.version.outputs.new == 'true'
        run: npm run test:browser
      - if: steps.version.outputs.new == 'true'
        run: npm install -g npm@11
```

Unverändert bleiben: `NODE_AUTH_TOKEN` aus `secrets.NPM_TOKEN`, `npm stage publish --access public`, der Tag-Schritt, `concurrency: release`, `permissions` und der Trigger `paths: [package.json]`.

## Abnahme nach der Übernahme

- `browser/config.spec.mjs`, alle weiteren Specs, `package.json` und `package-lock.json` bleiben unverändert (dieser Diff berührt sie nicht) und grün.
- Bei rotem Browser-Test in `ci.yml` liegt das Artefakt `browser-test-report` am Lauf.
- Ein Release-Lauf mit rotem Browser-Test endet vor `npm stage publish` und ohne neues Tag.
