(function () {
    'use strict';

    var MERMAID_URL = 'https://cdn.jsdelivr.net/npm/mermaid@11.16.1/dist/mermaid.esm.min.mjs';
    var languageNames = {
        c: 'C', cpp: 'C++', 'c++': 'C++', csharp: 'C#', cs: 'C#',
        python: 'Python', py: 'Python', matlab: 'MATLAB',
        javascript: 'JavaScript', js: 'JavaScript',
        typescript: 'TypeScript', ts: 'TypeScript',
        bash: 'Bash', shell: 'Shell', sh: 'Shell',
        powershell: 'PowerShell', ps1: 'PowerShell',
        html: 'HTML', xml: 'XML', css: 'CSS', scss: 'SCSS',
        json: 'JSON', yaml: 'YAML', yml: 'YAML', sql: 'SQL',
        ruby: 'Ruby', rust: 'Rust', java: 'Java', go: 'Go',
        markdown: 'Markdown', md: 'Markdown', text: 'Text'
    };

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        }

        return new Promise(function (resolve, reject) {
            var textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.setAttribute('readonly', '');
            textarea.style.cssText = 'position:fixed;inset:-9999px auto auto -9999px;opacity:0';
            document.body.appendChild(textarea);
            textarea.select();
            try {
                document.execCommand('copy') ? resolve() : reject(new Error('copy failed'));
            } catch (error) {
                reject(error);
            } finally {
                textarea.remove();
            }
        });
    }

    function initCodeBlocks() {
        document.querySelectorAll('div.highlighter-rouge:not(.language-mermaid)').forEach(function (block) {
            if (block.querySelector(':scope > .code-header')) return;

            var languageClass = Array.from(block.classList).find(function (name) {
                return name.indexOf('language-') === 0;
            });
            var key = languageClass ? languageClass.slice(9).toLowerCase() : '';
            var label = languageNames[key] || (key ? key.toUpperCase() : 'CODE');
            var header = document.createElement('div');
            var language = document.createElement('span');
            var button = document.createElement('button');

            header.className = 'code-header';
            language.className = 'code-lang';
            language.textContent = label;
            button.className = 'copy-btn';
            button.type = 'button';
            button.textContent = '复制';
            button.setAttribute('aria-label', '复制' + label + '代码');
            button.addEventListener('click', function () {
                var code = block.querySelector('.rouge-code pre, .highlight > pre');
                copyText(code ? code.textContent : '').then(function () {
                    button.textContent = '已复制';
                    button.classList.add('copied');
                    window.setTimeout(function () {
                        button.textContent = '复制';
                        button.classList.remove('copied');
                    }, 1600);
                }).catch(function () {
                    button.textContent = '复制失败';
                });
            });

            header.append(language, button);
            block.prepend(header);
        });
    }

    function renderMath() {
        if (typeof window.renderMathInElement !== 'function') return;
        window.renderMathInElement(document.body, {
            delimiters: [
                { left: '$$', right: '$$', display: true },
                { left: '\\[', right: '\\]', display: true },
                { left: '\\(', right: '\\)', display: false },
                { left: '$', right: '$', display: false }
            ],
            ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
            ignoredClasses: ['mermaid'],
            throwOnError: false,
            strict: 'warn'
        });
    }

    function prepareMermaid() {
        document.querySelectorAll('.highlighter-rouge.language-mermaid').forEach(function (block) {
            var code = block.querySelector('code');
            if (!code) return;
            var diagram = document.createElement('div');
            diagram.className = 'mermaid';
            diagram.textContent = code.textContent.trim();
            block.replaceWith(diagram);
        });

        return Array.from(document.querySelectorAll('.mermaid')).map(function (diagram) {
            diagram.dataset.mermaidSource = diagram.textContent.trim();
            return diagram;
        });
    }

    async function initMermaid() {
        var diagrams = prepareMermaid();
        if (!diagrams.length) return;

        var module = await import(MERMAID_URL);
        var mermaid = module.default;
        var rendering = false;
        var pending = false;

        async function render() {
            if (rendering) {
                pending = true;
                return;
            }
            rendering = true;

            var root = document.documentElement;
            var styles = getComputedStyle(root);
            var color = function (name) { return styles.getPropertyValue(name).trim(); };
            var isDark = root.dataset.theme === 'dark';

            mermaid.initialize({
                startOnLoad: false,
                securityLevel: 'strict',
                theme: 'base',
                themeVariables: {
                    darkMode: isDark,
                    background: color('--bg'),
                    primaryColor: isDark ? color('--surface') : color('--accent-subtle'),
                    primaryTextColor: color('--text'),
                    primaryBorderColor: color('--accent'),
                    lineColor: color('--text-secondary'),
                    secondaryColor: color('--surface'),
                    tertiaryColor: color('--code-bg'),
                    noteBkgColor: color('--surface'),
                    noteTextColor: color('--text'),
                    noteBorderColor: color('--border'),
                    fontFamily: 'system-ui, sans-serif'
                }
            });

            diagrams.forEach(function (diagram) {
                diagram.removeAttribute('data-processed');
                diagram.replaceChildren(document.createTextNode(diagram.dataset.mermaidSource));
            });

            try {
                await mermaid.run({ nodes: diagrams, suppressErrors: false });
            } catch (error) {
                console.error('Mermaid rendering failed:', error);
            } finally {
                rendering = false;
                if (pending) {
                    pending = false;
                    render();
                }
            }
        }

        await render();
        new MutationObserver(function (mutations) {
            if (mutations.some(function (mutation) { return mutation.attributeName === 'data-theme'; })) {
                render();
            }
        }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    window.addEventListener('DOMContentLoaded', function () {
        initCodeBlocks();
        renderMath();
        initMermaid().catch(function (error) {
            console.error('Mermaid could not be loaded:', error);
        });
    });
}());
