# FutManager V6.2 — Content Packs (400MB+)

- Aba **Conteúdo** para instalar packs
- Packs são listas de arquivos em `manifest.json`
- Instalação baixa e guarda em **Cache Storage**, ficando offline depois.

## Criar pack grande (400MB+)
Hospede seus arquivos e gere um manifest:
```json
{ "id":"season2026", "files":[{"url":"https://.../stadium1.jpg","size":123456}, ...] }
```
Depois aponte a UI para esse manifest.
