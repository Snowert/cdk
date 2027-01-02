Pipe Angular `standalone` et pur qui remplace strictement `null` ou `undefined` par un tiret (`—`) ou une chaîne de repli personnalisée.

Contrairement à l'opérateur `||`, les valeurs falsy valides (`0`, `false`, `''`) sont **préservées** sans substitution.

## Playground interactif

{{ NgDocActions.playground("DashIfNullPlayground") }}

## Utilisation

```html
{% raw %}<dd>{{ subjectCn() | dashIfNull }}</dd>
<dd>{{ count() | dashIfNull:'N/A' }}</dd>{% endraw %}
```

| Entrée | Résultat (`dashIfNull`) |
| --- | --- |
| `null` | `—` |
| `undefined` | `—` |
| `''` | `''` |
| `0` | `0` |
| `false` | `false` |
