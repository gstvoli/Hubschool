export interface LocalCommandBundle {
  powerShell: string;
  bash: string;
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

export function buildLocalLabCommands(params: {
  filename: string;
  code: string;
  runCommand: string;
}): LocalCommandBundle {
  const { filename, code, runCommand } = params;
  const normalizedCode = code.replace(/\r\n/g, '\n');

  // PowerShell: use @' ... '@ unless the code contains a line starting with '@
  const hasHereStringTerminator = /(^|\n)'@/m.test(normalizedCode);
  let powerShellWrite: string;
  if (hasHereStringTerminator) {
    const b64 = utf8ToBase64(normalizedCode);
    powerShellWrite = `[System.IO.File]::WriteAllText(".\\${filename}", [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String("${b64}")))`;
  } else {
    powerShellWrite = `@'\n${normalizedCode}\n'@ | Set-Content -Path ".\\${filename}" -Encoding UTF8`;
  }

  const powerShell = [
    'New-Item -ItemType Directory -Force -Path ".\\hubschool-lab" | Out-Null',
    'Set-Location ".\\hubschool-lab"',
    powerShellWrite,
    runCommand,
  ].join('\n');

  // Bash: pick unique EOF delimiter if code contains EOF
  let delimiter = 'EOF';
  if (normalizedCode.includes('EOF')) {
    delimiter = 'HUBSCHOOL_EOF';
    while (normalizedCode.includes(delimiter)) {
      delimiter += '_X';
    }
  }

  const bash = [
    'mkdir -p ./hubschool-lab && cd ./hubschool-lab',
    `cat <<'${delimiter}' > ./${filename}`,
    normalizedCode,
    delimiter,
    runCommand,
  ].join('\n');

  return { powerShell, bash };
}
