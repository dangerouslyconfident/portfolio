---
title: Shell from scratch
order: 5
year: 2026
cats: [systems]
tagline: A POSIX-style shell written in Java for the CodeCrafters challenge.
role: Development
status: CodeCrafters “Build Your Own Shell” challenge
stack: ["Java", "Maven", "ProcessBuilder API"]
skills: ["Systems programming", "Parsing & tokenisation", "Process management", "I/O redirection", "Job control", "Test-driven development"]
links:
  repo: https://github.com/dangerouslyconfident/ccbuildyourownshell
tone: "radial-gradient(circle at 70% 35%, #1aa88f, #02100e 70%)"
cover:
  src: ../../assets/projects/shell/session.png
  alt: "A session in the Java shell: echo with quotes, type, pwd, cd and error messages"
gallery:
  - src: ../../assets/projects/shell/quoting.png
    caption: "Single quotes, double quotes and backslash escapes"
  - src: ../../assets/projects/shell/builtins.png
    caption: "type: builtins first, then a search of PATH"
  - src: ../../assets/projects/shell/errors.png
    caption: "Errors, output redirected to a file, and cd .."
---

## Overview

A POSIX-style command shell written in Java as part of the CodeCrafters “Build Your Own Shell” challenge. It runs as an interactive REPL that parses input, executes built-in commands and launches external programs found on the system PATH.

Each stage of the challenge is verified against an automated test suite, which pushed the implementation towards the edge-case behaviour of real shells rather than a simplified imitation.

## Key features

- **Built-in commands**: `echo`, `type`, `pwd`, `cd` (including `~`), `jobs` and `exit`.
- **External programs**: Resolves executables by searching PATH and runs them in the shell's current working directory.
- **Quoting & escaping**: A hand-written tokeniser handling single quotes, double quotes and backslash escapes.
- **Redirection**: Standard output and error redirection with `>`, `>>`, `2>` and `2>>`.
- **Pipelines**: Multi-stage pipelines joined with `|`, mixing built-ins and external commands.
- **Background jobs**: Commands ending in `&` run in the background, tracked and reaped through a job list.

## How it works

Input is tokenised character by character so quoting rules apply exactly as a POSIX shell would, then split into pipeline stages and scanned for redirection operators.

External stages are launched with Java's `ProcessBuilder`, using `startPipeline` to connect them, while built-ins write to whichever stream the redirection targets. Background jobs are tracked in a job list and reaped before each prompt.
