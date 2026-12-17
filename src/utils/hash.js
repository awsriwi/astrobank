export function createHash(password) {
    const contraseña = `${password}:${password.lenght}:Astrobank`

    const mod = 4294967291

    //Numeros primos para multiplicar por cada letra
    const n1 = 31;
    const n2 = 37;
    const n3 = 41;
    const n4 = 43;


    //Bloques para revolver cada letra
    let b1 = 1779033703
    let b2 = 3144134277
    let b3 = 1013904242
    let b4 = 2773480762

    for (let i = 0; i < contraseña.length; i++) {
        const caracter = contraseña.charCodeAt(i)

        b1 = (n1 * 31 + caracter + i) % mod;
        b2 = (n2 * 37 + caracter + b1) % mod;
        b3 = (n3 * 41 + caracter + b2) % mod;
        b4 = (n4 * 43 + caracter + b3) % mod;
    }

    // 5. Convertimos cada bloque a hexadecimal de 8 caracteres y los unimos (32 caracteres total)
    const part1 = b1.toString(16).padStart(8, "0");
    const part2 = b2.toString(16).padStart(8, "0");
    const part3 = b3.toString(16).padStart(8, "0");
    const part4 = b4.toString(16).padStart(8, "0");

    return part1 + part2 + part3 + part4
}