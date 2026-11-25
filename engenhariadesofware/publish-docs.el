;;; publish-docs.el --- Exporta os arquivos .org para HTML em ../docs/ -*- lexical-binding: t; -*-

(require 'ox-publish)
(require 'ox-html)

(let* ((base-dir (file-name-directory (or load-file-name buffer-file-name)))
       (repo-root (expand-file-name ".." base-dir))
       (out-dir (expand-file-name "docs" repo-root))
       (custom-head
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">
<style>
  :root { --primary: #4f46e5; --bg: #ffffff; --fg: #1f2937; --muted: #6b7280; --border: #e5e7eb; --code-bg: #f3f4f6; }
  body { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; line-height: 1.65; color: var(--fg); background: var(--bg); max-width: 1040px; margin: 0 auto; padding: 2rem 1.25rem; }
  h1, h2, h3, h4 { color: #111827; margin-top: 1.75rem; }
  h1.title { border-bottom: 2px solid var(--primary); padding-bottom: 0.5rem; margin-top: 0; }
  a { color: var(--primary); text-decoration: none; }
  a:hover { text-decoration: underline; }
  table { border-collapse: collapse; width: 100%; margin: 1.25rem 0; font-size: 0.95rem; }
  th, td { border: 1px solid var(--border); padding: 0.55rem 0.75rem; text-align: left; vertical-align: top; }
  th { background: #f9fafb; font-weight: 600; }
  code { background: var(--code-bg); padding: 0.15rem 0.35rem; border-radius: 4px; font-size: 0.9em; }
  pre { background: var(--code-bg); padding: 1rem; border-radius: 6px; overflow-x: auto; }
  img, object, svg { max-width: 100%; height: auto; display: block; margin: 1rem auto; }
  .figure { text-align: center; margin: 1.5rem 0; }
  #table-of-contents { background: #f9fafb; border: 1px solid var(--border); border-radius: 6px; padding: 1rem 1.25rem; margin: 1.5rem 0; }
  #table-of-contents h2 { margin-top: 0; font-size: 1.1rem; }
  .topnav { background: #f3f4f6; padding: 0.6rem 1rem; border-radius: 6px; margin-bottom: 1.5rem; font-size: 0.92rem; }
  #postamble { margin-top: 3rem; padding-top: 1rem; border-top: 1px solid var(--border); color: var(--muted); font-size: 0.85rem; }
</style>"))
  (setq org-html-doctype "html5"
        org-html-html5-fancy t
        org-export-with-broken-links 'mark
        org-publish-use-timestamps-flag nil
        org-publish-project-alist
        `(("evasao-org"
           :base-directory ,base-dir
           :base-extension "org"
           :publishing-directory ,out-dir
           :recursive t
           :publishing-function org-html-publish-to-html
           :headline-levels 4
           :auto-preamble t
           :html-head ,custom-head
           :html-preamble "<div class=\"topnav\"><a href=\"/evasaoescolar/docs/index.html\">Documentação (Início)</a> | <a href=\"/evasaoescolar/docs/especificacaodecasosdeuso/README.html\">Casos de Uso</a> | <a href=\"/evasaoescolar/docs/especificacaoderequisitos/README.html\">Requisitos</a> | <a href=\"/evasaoescolar/\">Aplicação</a></div>"
           :with-author t
           :with-creator nil)
          ("evasao-static"
           :base-directory ,base-dir
           :base-extension "svg\\|png\\|puml\\|css"
           :publishing-directory ,out-dir
           :recursive t
           :publishing-function org-publish-attachment)
          ("evasao-docs"
           :components ("evasao-org" "evasao-static"))))
  (org-publish-project "evasao-docs" t))

;;; publish-docs.el ends here
