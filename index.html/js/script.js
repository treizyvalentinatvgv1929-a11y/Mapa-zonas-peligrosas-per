// This file contains the JavaScript code for the project. It handles the interactive features of the map, including geolocation, event listeners, and dynamic updates to the map based on user interactions.

function togglePopup() {
    const popup = document.getElementById("popup");
    popup.style.display = popup.style.display === "block" ? "none" : "block";
}

function toggleEmergencias(){
    const popup = document.getElementById("popupEmergencias");
    popup.style.display = popup.style.display === "block" ? "none" : "block";
}

document.getElementById("btnEmergencia").addEventListener("click", toggleEmergencias);

// Botón Empezar con fade y geolocalización
document.getElementById("btnEmpezar").addEventListener("click", ()=>{
    const inicio = document.getElementById("inicio");
    inicio.style.opacity = "0";
    setTimeout(()=>{
        inicio.style.display = "none";
        document.getElementById("header").style.display = "block";
        document.getElementById("map").style.display = "block";
        // Intento de geolocalización y alerta de proximidad
        if(navigator.geolocation){
            navigator.geolocation.getCurrentPosition(pos => {
                const userLatLng = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                map.setCenter(userLatLng);
                map.setZoom(16);
                new google.maps.Marker({
                    position: userLatLng,
                    map: map,
                    icon: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
                    title: "Tú estás aquí"
                });

                // Revisar proximidad a zonas rojas
                todasLasZonas.forEach(zona => {
                    if (zona.nivel === "alto") {
                        const distancia = google.maps.geometry.spherical.computeDistanceBetween(
                            new google.maps.LatLng(zona.lat, zona.lng),
                            new google.maps.LatLng(userLatLng.lat, userLatLng.lng)
                        );
                        if (distancia <= 300) {
                            alert("⚠ ¡Cuidado! Te estás acercando a una zona de alto riesgo: " + zona.nombre);
                        }
                    }
                });
            }, ()=>{ 
                console.log("No se pudo obtener la ubicación"); 
            });
        } else {
            alert("Geolocalización no soportada por tu navegador");
        }
    }, 1000);
});

let map;

function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: -12.0464, lng: -77.0428 },
        zoom: 11,
    });

    // Zonas rojas extra alrededor de SJ de Miraflores / Villa El Salvador
    const zonasAltasExtra = [
        { nombre: "Alto Riesgo 1", lat: -12.1650, lng: -76.9600, radio: 1200, nivel: "alto" },
        { nombre: "Alto Riesgo 2", lat: -12.1500, lng: -76.9700, radio: 1200, nivel: "alto" },
        { nombre: "Alto Riesgo 3", lat: -12.210780, lng: -76.931418, radio: 1200, nivel: "alto" },
        { nombre: "Alto Riesgo 4", lat: -12.1900, lng: -76.9800, radio: 1200, nivel: "alto" },
        { nombre: "Alto Riesgo 5", lat: -12.163045, lng: -76.959957, radio: 1200, nivel: "alto" }
    ];

    // Zonas principales
    const zonas = [
        // Zonas altas (rojo)
        { nombre: "San Juan de Lurigancho", lat: -12.0000, lng: -77.0250, radio: 2000, nivel: "alto" },
        { nombre: "San Martín de Porres", lat: -12.0250, lng: -77.0750, radio: 2000, nivel: "alto" },
        { nombre: "Comas", lat: -12.0080, lng: -77.0750, radio: 1800, nivel: "alto" },
        { nombre: "Villa María del Triunfo", lat: -12.5250, lng: -77.0250, radio: 2000, nivel: "alto" },
        { nombre: "Callao", lat: -12.0714, lng: -77.1310, radio: 1500, nivel: "alto" },
        { nombre: "San Juan de Miraflores – Sector Los Héroes", lat: -12.1350, lng: -76.9600, radio: 1500, nivel: "alto" },
        { nombre: "Villa El Salvador – Zona Industrial", lat: -12.5800, lng: -76.9900, radio: 1500, nivel: "alto" },

        // Zonas intermedias (amarillo)
        { nombre: "Villa El Salvador – Sector Nueva Alianza", lat: -12.5700, lng: -76.9800, radio: 1500, nivel: "medio" },
        { nombre: "San Juan de Miraflores – Sector La Union", lat: -12.1300, lng: -76.9650, radio: 1500, nivel: "medio" },

        // Zona baja entre Surco y San Juan de Miraflores (verde)
        { nombre: "Zona Segura Entre Surco y SJ de Miraflores", lat: -12.1200, lng: -76.9900, radio: 1500, nivel: "bajo" },

        // Otras zonas bajas
        { nombre: "Miraflores", lat: -12.1211, lng: -77.0297, radio: 1200, nivel: "bajo" },
        { nombre: "La Molina", lat: -12.0900, lng: -76.9500, radio: 1500, nivel: "bajo" },
        { nombre: "Barranco", lat: -12.1500, lng: -77.0200, radio: 1200, nivel: "bajo" }
    ];

    // Unir ambos arreglos
    window.todasLasZonas = zonas.concat(zonasAltasExtra);

    todasLasZonas.forEach(zona => {
        let colorZona, colorCentro;
        switch(zona.nivel){
            case "alto": colorZona="#FF0000"; colorCentro="#990000"; break;
            case "medio": colorZona="#FFFF00"; colorCentro="#CCCC00"; break;
            case "bajo": colorZona="#00FF00"; colorCentro="#009900"; break;
        }

        // Círculo grande
        new google.maps.Circle({
            strokeColor: colorZona,
            strokeOpacity:0.8,
            strokeWeight:2,
            fillColor: colorZona,
            fillOpacity:0.25,
            map: map,
            center: {lat: zona.lat, lng: zona.lng},
            radius: zona.radio
        });

        // Círculo central que palpita
        let radioInicial = 200;
        let creciendo = true;
        const pulsante = new google.maps.Circle({
            strokeColor: colorCentro,
            strokeOpacity:0.9,
            strokeWeight:2,
            fillColor: colorCentro,
            fillOpacity:0.8,
            map: map,
            center: {lat: zona.lat, lng: zona.lng},
            radius: radioInicial
        });

        setInterval(()=> {
            if(creciendo){
                radioInicial += 5;
                if(radioInicial>=250) creciendo=false;
            } else {
                radioInicial -=5;
                if(radioInicial<=200) creciendo=true;
            }
            pulsante.setRadius(radioInicial);
        }, 100);

        // Info al hacer clic
        const info = new google.maps.InfoWindow({
            content: `<h3>${zona.nombre} (${zona.nivel.toUpperCase()})</h3>
                      <p>${
                        zona.nivel === "alto" 
                          ? "Zona de alto riesgo: asesinatos, robos frecuentes"
                          : zona.nivel === "medio"
                          ? "Zona de riesgo medio: robos y hurtos"
                          : "Zona segura: patrullaje de serenazgo frecuente"
                      }</p>`
        });

        pulsante.addListener('click', function(e){
            info.setPosition({lat: zona.lat, lng: zona.lng});
            info.open(map);
        });
    });
}