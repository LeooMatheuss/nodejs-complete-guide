# Anotações — Event Loop em profundidade

## Ordem (CommonJS)

síncrono → nextTick → microtasks → timers → poll (I/O) → check (setImmediate) → close

## Ordem (ES Module, nível superior)

síncrono → **microtasks → nextTick** → fases do loop

## Minhas observações

<!-- anotações pessoais -->
