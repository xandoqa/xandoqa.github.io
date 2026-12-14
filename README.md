# xande.dev · Portfólio

Portfólio de **Alexandre Rodrigues Costa**: desenvolvedor de jogos, concept artist e engenheiro de software.

Site estático (HTML, CSS e JavaScript puros, sem build), com visual de jogo:

- **Tela de título** na primeira visita da sessão (pode ser pulada).
- **Mini protótipo jogável** no topo: o Joshua, do *BlueBell*, anda com WASD/setas (ou direcional na tela, no celular) e coleta 5 descobertas.
- **Ficha do personagem** (habilidades), **registro de missões** (trajetória), **jogo em destaque** (BlueBell), **outros projetos**, **artbook** com lightbox e **contato**.
- **Console** (`~` ou botão no canto): `help`, `sobre`, `ir <seção>`, `bluebell`, `lang en`, `baleia`…
- **PT / EN**: textos em inglês ficam no atributo `data-en` de cada elemento.
- Código Konami chama a baleia. 🐋

## Estrutura

```
index.html        conteúdo (PT no HTML, EN em data-en)
style.css         visual
script.js         idioma, jogo, galeria, console
assets/bluebell/  capa, logo e sprite sheet do Joshua (5 quadros × frente/lado/costas)
assets/art/       ilustrações (versão cheia e -thumb)
```

## Como editar

- **Novo projeto**: copie um `<article class="level">` em `#projetos`.
- **Nova missão**: copie um `<li class="quest">` em `#missoes` (`class="quest active"` para “em andamento”).
- **Nova arte**: coloque a imagem em `assets/art/` e adicione um item no array `art` em `script.js`.

## Rodar localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

## Publicar

Hospedado no GitHub Pages: *Settings → Pages → Deploy from a branch → `main` / root*.
