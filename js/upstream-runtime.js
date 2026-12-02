/*
 * Runtime guard for the live SGML main-branch imports in index.html.
 * The runtime itself is never bundled here: every URL resolves to the current
 * cardhollow/sgml main branch, and this file only verifies required globals.
 */
(() => {
  'use strict';

  const REPOSITORY = 'cardhollow/sgml';
  const BRANCH = 'main';
  const BASE = `https://githubraw.com/${REPOSITORY}/${BRANCH}`;

  // Keep this list in the same order as the live <script> tags in index.html.
  // The URLs intentionally stay on the moving main branch rather than a tag,
  // commit, local vendor directory, or copied snapshot.
  const expectedScripts = [
    'tex-chtml.js',
    'marked.js',
    'js/sgml-icons.js',
    'js/sgml-tagscan.js',
    'js/editor-language.js',
    'js/app-state.js',
    'js/sgml-extensions.js',
    'js/vector-sgml.js',
    'js/sgml-graphs.js',
    'js/sgml-renderer.js',
    'js/sgml-bookmarks.js',
    'js/file-converter.js',
    'js/focus-center.js'
  ];

  function getResourceElement(path) {
    return document.querySelector(`[data-sgml-upstream="${path}"]`);
  }

  function resourceURL(path) {
    const element = getResourceElement(path);
    if (!element) return `${BASE}/${path}`;
    return element.href || element.src || `${BASE}/${path}`;
  }

  const stylesheet = resourceURL('style.css');
  const scripts = expectedScripts.map(resourceURL);
  const resources = {
    repository: REPOSITORY,
    branch: BRANCH,
    delivery: 'live main-branch script URLs; no local SGML runtime copies',
    stylesheet,
    scripts,
    renderer: resourceURL('js/sgml-renderer.js'),
    converter: resourceURL('js/file-converter.js'),
    markdown: resourceURL('marked.js'),
    mathJax: resourceURL('tex-chtml.js'),
    icons: resourceURL('js/sgml-icons.js'),
    tagScanner: resourceURL('js/sgml-tagscan.js'),
    extensions: resourceURL('js/sgml-extensions.js'),
    vector: resourceURL('js/vector-sgml.js'),
    graphs: resourceURL('js/sgml-graphs.js'),
    bookmarks: resourceURL('js/sgml-bookmarks.js'),
    focusCenter: resourceURL('js/focus-center.js')
  };

  const ready = Promise.resolve().then(() => {
    const missing = [];
    if (typeof window.renderSGML !== 'function') missing.push('renderSGML()');
    if (!window.SGMLFileConverter || typeof window.SGMLFileConverter.convertResponse !== 'function') {
      missing.push('SGMLFileConverter.convertResponse()');
    }
    if (!window.marked || typeof window.marked.parse !== 'function') missing.push('marked.parse()');
    if (!window.MathJax) missing.push('MathJax');
    if (!window.SGMLICON) missing.push('SGMLICON');
    if (!window.SGMLTagScan) missing.push('SGMLTagScan');
    if (!window.SGML_EDITOR_LANGUAGE) missing.push('SGML_EDITOR_LANGUAGE');
    if (typeof window.preprocessSGMLExtensions !== 'function') missing.push('preprocessSGMLExtensions()');
    if (!window.vectorSGML) missing.push('vectorSGML');
    if (typeof window.setupGraphs !== 'function') missing.push('setupGraphs()');
    if (typeof window.setupBookmarks !== 'function') missing.push('setupBookmarks()');

    if (missing.length) {
      throw new Error(
        `The live upstream SGML runtime did not initialize: ${missing.join(', ')}. ` +
        'Check the network tab for failed cardhollow/sgml main-branch resource requests.'
      );
    }

    console.info('[SGML Library] Live upstream SGML runtime ready:', resources);
    return resources;
  });

  // Attach a handler immediately to avoid an unhandled-rejection warning before
  // app.js awaits the same promise during DOMContentLoaded.
  ready.catch(() => {});

  window.SGMLRuntime = {
    repository: REPOSITORY,
    branch: BRANCH,
    base: BASE,
    ready,
    resources,
    getLoadedResources() {
      return [stylesheet, ...scripts];
    }
  };
})();
