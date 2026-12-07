/**
 * ====================================================================
 * APPLICATION : OùQAC - Tests
 * FICHIER : version.test.js
 * RÔLE : Vérifie que le numéro de version n'a qu'une seule source
 * ====================================================================
 * * DESCRIPTION :
 * - La version est au format MAJEUR.MINEUR.CORRECTIF.
 * - Le panel admin utilise bien la valeur de shared/js/version.js.
 * - package.json (s'il existe) porte le même numéro : sinon les deux
 * pourraient diverger sans que personne ne le voie.
 **/

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { APP_VERSION } from '../shared/js/version.js';
import { CONFIG } from '../admin/js/config.js';

test('la version est au format MAJEUR.MINEUR.CORRECTIF', () => {
    assert.match(APP_VERSION, /^\d+\.\d+\.\d+$/);
});

test("le panel admin utilise la version de shared/js/version.js", () => {
    assert.equal(CONFIG.APP_VERSION, APP_VERSION);
});

// package.json arrive avec l'outillage (CI) : le test ne s'applique que s'il est présent
const packagePath = resolve(import.meta.dirname, '../package.json');
test('package.json a le même numéro de version', { skip: !existsSync(packagePath) }, () => {
    const pkg = JSON.parse(readFileSync(packagePath, 'utf-8'));
    assert.equal(pkg.version, APP_VERSION);
});
