# Tvariai: Hostinger MySQL turinys

Hostinger Node.js diegimas: `npm run build`, išvestis `.next`, startas `npm run start`.
Jei ruošiama atskira ChatGPT Sites versija, jai naudoti `npm run build:sites`.

Hostinger → tvariai.eu → Aplinkos kintamieji:

| Raktas | Reikšmė |
| --- | --- |
| DB_HOST | Vidinis MySQL adresas iš Hostinger |
| DB_PORT | MySQL prievadas, paprastai 3306 |
| DB_NAME | u384925739_tvariai |
| DB_USER | Prie šios bazės priskirtas MySQL naudotojas |
| DB_PASSWORD | To naudotojo slaptažodis |
| CONTENT_BACKEND | mysql |

Nenaudoti `NEXT_PUBLIC_` šiems raktams; išsaugoti jau esančius kintamuosius.
Perjungimas nekeičia lentelių ir nekopijuoja naujesnių įrašų: prieš diegiant
palyginti paskelbtą turinį su importuota kopija. Pakeitus tik
`CONTENT_BACKEND` (jį pašalinus), turinys vėl skaitomas ir redaguojamas Supabase.
MySQL ir Supabase turinio pakeitimai tarpusavyje nesinchronizuojami.

Prisijungimai, administratorių teisės, nuotraukos ir kitos funkcijos
(užklausos, partneriai, svetainės parametrai, statistika) lieka Supabase.
Admin API priima tik patikrintus Supabase administratorius. Jau sukurtų
straipsnių ir projektų pakeitimai siunčiami aiškiai paspaudus išsaugojimo mygtuką.
