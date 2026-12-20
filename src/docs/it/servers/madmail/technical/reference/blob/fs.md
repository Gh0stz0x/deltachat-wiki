---
title: Riferimento archiviazione blob su filesystem
description: Riferimento per il modulo storage.blob.fs, che archivia i corpi dei messaggi in una directory del filesystem.
category: Tecnico
---

# Filesystem

Questo modulo archivia i corpi dei messaggi in una directory del filesystem.

```
storage.blob.fs {
    root <directory>
}
```

```
storage.blob.fs <directory>
```

## Direttive di configurazione

### root _path_
Predefinito: non impostato

Percorso della directory sul filesystem. Deve essere leggibile e scrivibile dal processo del server.
Se non esiste, verrà creata (la directory padre deve essere scrivibile a tale scopo). I percorsi relativi vengono interpretati rispetto alla directory di stato del server.
