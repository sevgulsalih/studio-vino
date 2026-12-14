
const vuorot = ["06.00–12.00", "12.00–18.00", "17.30–23.30"];
const kiinni = ["24.12.", "25.12.", "26.12."];

const kuukaudet = ["Tammikuu", "Helmikuu", "Maaliskuu", "Huhtikuu", "Toukokuu", "Kesäkuu",
  "Heinäkuu", "Elokuu", "Syyskuu", "Lokakuu", "Marraskuu", "Joulukuu"];
const viikonpaivat = ["Sunnuntai", "Maanantai", "Tiistai", "Keskiviikko", "Torstai", "Perjantai", "Lauantai"];


const tanaan = new Date();
const huominen = new Date(tanaan.getFullYear(), tanaan.getMonth(), tanaan.getDate() + 1);

function paivanAlku(paiva) {
  return new Date(paiva.getFullYear(), paiva.getMonth(), paiva.getDate());
}

function onSuljettu(paiva) {
  return kiinni.includes(lyhytPaiva(paiva));
}

function seuraavaVapaaPaiva(alkaen) {
  let paiva = paivanAlku(alkaen);
  while (onSuljettu(paiva)) {
    paiva = new Date(paiva.getFullYear(), paiva.getMonth(), paiva.getDate() + 1);
  }
  return paiva;
}

let valittuPaiva = seuraavaVapaaPaiva(huominen);
let kuukausi = new Date(valittuPaiva.getFullYear(), valittuPaiva.getMonth(), 1);
let valitutAjat = [];


function hae(id) {
  return document.getElementById(id);
}


function lyhytPaiva(paiva) {
  return paiva.getDate() + "." + (paiva.getMonth() + 1) + ".";
}


function vapaatPaikat(paiva, vuoronNumero) {
  return (paiva.getDate() * 5 + paiva.getMonth() * 3 + vuoronNumero * 4) % 7;
}


function naytaKuukausi() {
  const vuosi = kuukausi.getFullYear();
  const kk = kuukausi.getMonth();
  const paiviaKuussa = new Date(vuosi, kk + 1, 0).getDate();

  hae("kk-nimi").textContent = kuukaudet[kk] + " " + vuosi;
  hae("edellinen-kk").disabled =
    kuukausi.getFullYear() < huominen.getFullYear() ||
    (kuukausi.getFullYear() === huominen.getFullYear() &&
      kuukausi.getMonth() <= huominen.getMonth());
  hae("paivat").innerHTML = "";

  for (let numero = 1; numero <= paiviaKuussa; numero++) {
    const paiva = new Date(vuosi, kk, numero);
    const nappi = document.createElement("button");
    nappi.type = "button";
    nappi.textContent = numero;
    nappi.disabled = paiva < huominen;
    nappi.setAttribute("aria-label", viikonpaivat[paiva.getDay()] + " " + lyhytPaiva(paiva));

    
    if (numero === 1) {
      nappi.style.gridColumnStart = paiva.getDay() || 7;
    }

    if (paiva.getTime() === paivanAlku(valittuPaiva).getTime()) {
      nappi.className = "valittu-paiva";
      nappi.setAttribute("aria-pressed", "true");
    }

    nappi.addEventListener("click", function () {
      valitsePaiva(paiva);
      const valittuNappi = document.querySelector(".valittu-paiva");
      if (valittuNappi) valittuNappi.focus();
    });

    hae("paivat").append(nappi);
  }
}


function naytaAjat() {
  const otsikko = viikonpaivat[valittuPaiva.getDay()] + " " +
    lyhytPaiva(valittuPaiva) + " " + valittuPaiva.getFullYear();

  hae("paiva-nimi").textContent = otsikko;
  hae("edellinen-paiva").disabled = paivanAlku(valittuPaiva).getTime() <= paivanAlku(huominen).getTime();
  hae("ajat").innerHTML = "";

  if (kiinni.includes(lyhytPaiva(valittuPaiva))) {
    hae("ajat").textContent = "Studio on kiinni tänä päivänä.";
    return;
  }

  vuorot.forEach(function (vuoro, numero) {
    const paikat = vapaatPaikat(valittuPaiva, numero);
    const aika = otsikko + " klo " + vuoro;

    const rivi = document.createElement("div");
    rivi.className = "vuoro";
    rivi.innerHTML = "<p><strong>" + vuoro + "</strong><br><small>Vapaita paikkoja: " + paikat + "</small></p>";

    const nappi = document.createElement("button");
    nappi.type = "button";

    if (paikat === 0) {
      nappi.textContent = "Varattu";
      nappi.disabled = true;
    } else {
      paivitaNappi(nappi, aika);
      nappi.addEventListener("click", function () {
        vaihdaValinta(aika);
        paivitaNappi(nappi, aika);
      });
    }

    rivi.append(nappi);
    hae("ajat").append(rivi);
  });
}

function paivitaNappi(nappi, aika) {
  const valittu = valitutAjat.includes(aika);
  nappi.textContent = valittu ? "Valittu ✓" : "Varaa";
  nappi.classList.toggle("valittu", valittu);
}


function vaihdaValinta(aika) {
  if (valitutAjat.includes(aika)) {
    valitutAjat = valitutAjat.filter((valittu) => valittu !== aika);
  } else {
    valitutAjat.push(aika);
  }

  hae("valitut").innerHTML = valitutAjat.map((valittu) => "<li>" + valittu + "</li>").join("");
  hae("ei-valintoja").hidden = valitutAjat.length > 0;
}

function valitsePaiva(paiva) {
  valittuPaiva = paivanAlku(paiva);
  kuukausi = new Date(paiva.getFullYear(), paiva.getMonth(), 1);
  naytaKuukausi();
  naytaAjat();
}


function siirraKuukautta(maara) {
  kuukausi = new Date(kuukausi.getFullYear(), kuukausi.getMonth() + maara, 1);
  if (kuukausi.getFullYear() < huominen.getFullYear() ||
      (kuukausi.getFullYear() === huominen.getFullYear() &&
       kuukausi.getMonth() < huominen.getMonth())) {
    kuukausi = new Date(huominen.getFullYear(), huominen.getMonth(), 1);
  }
  naytaKuukausi();
}

function siirraPaivaa(maara) {
  valitsePaiva(new Date(valittuPaiva.getFullYear(), valittuPaiva.getMonth(), valittuPaiva.getDate() + maara));
}

hae("edellinen-kk").addEventListener("click", () => siirraKuukautta(-1));
hae("seuraava-kk").addEventListener("click", () => siirraKuukautta(1));
hae("edellinen-paiva").addEventListener("click", () => siirraPaivaa(-1));
hae("seuraava-paiva").addEventListener("click", () => siirraPaivaa(1));

// Avaa kalenteri ensimmäiseen vapaaseen päivään
valitsePaiva(huominen);