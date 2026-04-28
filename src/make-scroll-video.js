const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { getArg, getNumberArg, parseArgs, requireArg, resolveFromCwd } = require("./cli");

function escapeDrawtext(value) {
  return String(value)
    .replaceAll("\\", "\\\\")
    .replaceAll(":", "\\:")
    .replaceAll("'", "\\'")
    .replaceAll(",", "\\,");
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const left = resolveFromCwd(requireArg(args, "left"));
  const right = resolveFromCwd(requireArg(args, "right"));
  const output = resolveFromCwd(requireArg(args, "output"));
  const duration = getNumberArg(args, "duration", 12);
  const fps = getNumberArg(args, "fps", 30);

  const leftTitle = escapeDrawtext(getArg(args, "left-title", "ORIGINAL WEBPAGE"));
  const leftSubtitle = escapeDrawtext(getArg(args, "left-subtitle", ""));
  const rightTitle = escapeDrawtext(getArg(args, "right-title", "CLONE"));
  const rightSubtitle = escapeDrawtext(getArg(args, "right-subtitle", ""));

  fs.mkdirSync(path.dirname(output), { recursive: true });

  const filter = [
    `[0:v]scale=540:-1,crop=540:1350:0:'(in_h-1350)*t/${duration}',setsar=1[left]`,
    `[1:v]scale=540:-1,crop=540:1350:0:'(in_h-1350)*t/${duration}',setsar=1[right]`,
    `[left]drawbox=x=0:y=0:w=540:h=1350:color=black@0.08:t=fill[leftt]`,
    `[right]drawbox=x=0:y=0:w=540:h=1350:color=black@0.03:t=fill[rightt]`,
    `[leftt][rightt]hstack=inputs=2[stack]`,
    `[stack]drawbox=x=0:y=0:w=1080:h=108:color=black@0.58:t=fill`,
    `drawbox=x=528:y=0:w=24:h=1350:color=black@0.48:t=fill`,
    `drawbox=x=536:y=0:w=8:h=1350:color=white@0.95:t=fill`,
    `drawtext=text='${leftTitle}':x=28:y=22:fontsize=38:fontcolor=white`,
    `drawtext=text='${leftSubtitle}':x=28:y=66:fontsize=24:fontcolor=white@0.88`,
    `drawtext=text='${rightTitle}':x=568:y=22:fontsize=38:fontcolor=white`,
    `drawtext=text='${rightSubtitle}':x=568:y=66:fontsize=24:fontcolor=white@0.88`
  ].join(",");

  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-loop",
      "1",
      "-i",
      left,
      "-loop",
      "1",
      "-i",
      right,
      "-filter_complex",
      filter,
      "-t",
      String(duration),
      "-r",
      String(fps),
      "-pix_fmt",
      "yuv420p",
      output
    ],
    { stdio: "inherit" }
  );

  console.log(`Saved video: ${output}`);
}

main();
