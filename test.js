const fs = require("fs");

const inputFile = "data/test.txt";
const outputFile = "data/ecOrderCode.json";

const content = fs.readFileSync(inputFile, "utf8");

const lines = content.split(/\r?\n/);

const uniqueData = new Map();

for (let i = 1; i < lines.length; i++) {
    let line = lines[i];

    if (!line.trim()) {
        continue;
    }

    // Hapus backslash
    line = line.replace(/\\/g, "");

    // Hapus double quote
    line = line.replace(/"/g, "");

    /*
     * Sekarang contoh:
     *
     * ...payload:{cancelAll:true,ecOrderCode:xxx,lineNums:0,orderCode:xxx}...
     */

    const key = "orderId :";
    console.log(line)
    const start = line.indexOf(key);

    if (start === -1) {
        continue;
    }

    // Ambil data setelah ecOrderCode:
    const valueStart = start + key.length;

    // Cari koma berikutnya
    const end = line.indexOf(",", valueStart);

    let ecOrderCode;

    if (end === -1) {
        ecOrderCode = line.substring(valueStart);
    } else {
        ecOrderCode = line.substring(valueStart, end);
    }

    ecOrderCode = ecOrderCode.trim();

    if (!ecOrderCode) {
        continue;
    }

    // Ambil timestamp
    const timestampMatch = lines[i].match(
        /^"([^"]+)"/
    );

    const timestamp = timestampMatch
        ? timestampMatch[1]
        : "";

    // Ambil source
    const sourceMatch = lines[i].match(
        /^"[^"]+","([^"]+)"/
    );

    const source = sourceMatch
        ? sourceMatch[1]
        : "";

    // DISTINCT berdasarkan ecOrderCode
    if (!uniqueData.has(ecOrderCode)) {
        uniqueData.set(ecOrderCode,ecOrderCode);
    }
}

const output = [...uniqueData.values()];

fs.writeFileSync(
    outputFile,
    JSON.stringify(output, null, 2),
    "utf8"
);

console.log(`Total unique ecOrderCode: ${output.length}`);
console.log(`Output: ${outputFile}`);