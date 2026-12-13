# LUCAND / The work behind the evolution
## V0.5 — pacote de produção audiovisual (cenas ainda não geradas)
Conceito: a evolução é sua. Athletic Heritage: Dark Ivy #151C17, Forest #263C30, Olive #626D50, Sage #B6BDA0, Ivory #E8E2D3, Charcoal #292B28. Fotografia esportiva editorial, luz natural, verde dessaturado, contraste orgânico, pele natural, granulação discreta. Nada de neon, logos de terceiros, palavras, letras ou atletas famosos. Não simular o espaço real da academia nem o rosto de Lucas. Usar atletas fictícios adultos e rotular campanha conceitual. Fotos reais do fundador/academia dependem de autorização.

## Produção mínima (começar aqui)
1. Criar projeto LUCAND — ATHLETIC HERITAGE no Flow. Importar assets/campaign.webp como frame de referência.
2. Gerar primeiro um clipe de corrida de 6–8 segundos, 16:9, uma saída. Usar Frames to Video com o modelo compatível disponível (Veo ou Omni). Conferir custo e duração na interface antes de gerar; não assumir créditos fixos.
3. Revisar anatomia, passadas, enquadramento, cores e estabilidade. Só repetir se houver defeito relevante.
4. Depois produzir imagens de força e constância. Não gastar créditos com vídeos de todas as seções antes de aprovar a Hero.
5. Se aprovada, criar versão vertical específica, não recortar automaticamente a horizontal. No celular, a imagem estática permanece a alternativa preferencial.

## Storyboard opcional — corte de 12 segundos
| Cena | Corte final | Composição |
|---|---|---|
| Preparação | 0–2s | mãos amarrando tênis, close |
| Movimento | 2–6s | corredor em estrada, lado direito |
| Força | 6–9s | mãos e barra, equipamento genérico |
| Continuidade | 9–12s | estrada, corredor segue adiante |
Gerar clipes separadamente (4–8s conforme modelo), cortar trechos no editor. Manter câmera e paleta consistentes. Transições por corte de ação. Se o loop ficar perceptível, preferir um único take estável de 6–8s. Não inserir título no vídeo: HTML mantém texto legível e acessível.

## Prompts de vídeo (inglês)
### V01 — Hero desktop / prioridade máxima
Use the supplied image as the first-frame reference. Photorealistic premium athletic heritage campaign, one continuous tracking shot from behind an anonymous adult runner in an unbranded olive sleeveless training top and dark charcoal shorts, running steadily on a damp asphalt road through dense subtropical forest at dawn. Preserve the subject, outfit, environment and lighting from the reference. Runner remains in the right third throughout, left half stays dark and visually calm for website typography. Slow stabilized camera tracking, natural footfalls, subtle mist and soft warm rim light, muted forest green and ivory highlights, restrained 35mm film texture, realistic proportions and movement. No cuts, text, logos, sudden zooms, flashing lights, exaggerated muscles, or invented gym interior. Landscape 16:9.

### V02 — Preparação / opcional
Macro editorial sports film of an anonymous adult athlete tying the laces of unbranded off-white running shoes on damp pavement before sunrise. Olive fabric and charcoal shorts at the edge of frame, natural hands, subtle breathing and controlled motion, shallow depth of field, soft natural sidelight, muted earthy colors. Slow deliberate camera push. No text, logos, extra fingers or abrupt movement. Landscape 16:9.

### V03 — Força / opcional
Photorealistic editorial training campaign, close side angle of an anonymous adult athlete performing a controlled barbell deadlift with moderate load and consistent form in a generic minimal dark training studio. Focus on hands gripping the bar and the movement of the weight; charcoal steel, olive tones, soft daylight, matte textures. Stable camera and natural movement. This is conceptual imagery, not an actual LUCAND location. No brand marks, writing, neon lights, exaggerated motion or unsafe technique. Landscape 16:9.

### V04 — Continuidade / opcional
Wide cinematic shot of the same anonymous adult runner from the supplied reference, continuing along the forest road toward the morning light, runner kept on the right side, steady pace, calm camera, muted green and ivory color grade. No triumph pose, text or logos. Landscape 16:9.

### V05 — Hero mobile / depois da aprovação desktop
Use the approved reference image and maintain the same runner, olive top and forest setting. Vertical 9:16 editorial sports campaign. Keep runner in the upper middle/right, reserve the bottom 45 percent for a dark and quiet typography area, steady rear tracking shot, natural gait, subtle dawn mist. No text, logos, cuts or rapid zoom. Render as a separate portrait composition.

## Prompts de imagens (Nano Banana ou modelo disponível)
### I01 — Força (4:5)
Photorealistic athletic editorial photograph, close-up of an anonymous adult athlete's hands gripping a matte steel barbell, olive training clothes, realistic chalk and skin detail, generic charcoal studio, soft natural side light, muted forest-green shadows, ivory highlights, refined film grain. Leave negative space above and below for web crop. No text, logos, fake facility or unsafe pose.

### I02 — Resistência (4:5)
Athletic heritage editorial photograph using the approved runner reference, anonymous runner on forest road at dawn, olive sleeveless top and charcoal shorts, realistic motion frozen in a strong but natural stride, muted greens and warm soft light. Subject on the right, calm background. No writing or logos.

### I03 — Constância (4:5)
Quiet editorial still life of unbranded running shoes, a simple training notebook without legible writing and a folded olive towel on a dark wooden bench, soft morning light, muted natural colors and subtle textures. No brand logos, readable text or suggestion that this depicts the real gym.

## Seleção e edição
- Hero desktop: 16:9, exportar master editado de 6–12s; mobile 9:16. Sem áudio para o site.
- Revisar frame por frame: mãos, pés, sombras, objetos, flicker, continuidade, ausência de texto deformado e segurança dos movimentos.
- DaVinci Resolve é opcional: cortar e colorir se necessário. Manter masters fora do Git.
- Não assumir permissão comercial de um ativo sem revisar termos aplicáveis, autorizações e marcas.
- Registrar modelo, prompt, data, variante e aprovação de cada ativo.

## Pipeline técnico
Instalar FFmpeg com ffprobe acessíveis no PATH. No PowerShell, na raiz do repositório:
```powershell
node scripts/prepare-media.mjs desktop "C:\caminho\hero-desktop-master.mp4"
node scripts/prepare-media.mjs mobile "C:\caminho\hero-mobile-master.mp4"
```
O script valida proporção e duração, remove áudio, gera MP4 H.264 e WebM VP9, 24 fps, desktop 1280x720 e mobile 540x960. Limite por arquivo: 4 MB desktop e 2 MB mobile. Não sobrescreve exports; se houver falha parcial, mover os arquivos de saída antes de repetir. O limite é uma checagem após a codificação, não garantia prévia. Não habilitar mídia sem revisão visual.
Após confirmar arquivos, seguir docs/campaign-media.md para configurar src/data/media.ts. A configuração atual continua vazia. Não modificar a main ou publicar sem homologação.
Os testes atuais da versão 0.4 verificam o modo sem vídeo; adaptar essa asserção e adicionar testes com mídia real na integração V0.6.
## Referências oficiais
- https://labs.google/fx/tools/flow
- https://support.google.com/flow/answer/16353334
- https://support.google.com/flow/answer/16352836
