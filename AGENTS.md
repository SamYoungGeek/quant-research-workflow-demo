# Contributor guidance

Keep this a standalone demonstration. Retain only independently written code, synthetic data, and evidence cards describing this public repository. Never include private code, internal documents, production parameters, credentials, real market data, or employer materials. Do not add network access or a model dependency without revisiting scope.

Use the callable tool's declared JSON schema. Every successful retrieved answer must cite evidence present in docs/evidence.json; unmatched requests must return no_evidence. A materially changed evidence card needs a new versioned ID. Check both documented entry points and run node --test before release.
