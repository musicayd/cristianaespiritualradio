const CACHE_NAME = "radio-cache-v69";

/* =========================
   FIREBASE CLOUD MESSAGING
========================= */

importScripts(
    "https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js"
);

importScripts(
    "https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js"
);

firebase.initializeApp({
    apiKey: "AIzaSyAhQzly1lZemafx1SU1iQKlav6oyDTOqKw",
    authDomain: "radiocristianaespiritual.firebaseapp.com",
    databaseURL: "https://radiocristianaespiritual-default-rtdb.firebaseio.com",
    projectId: "radiocristianaespiritual",
    storageBucket: "radiocristianaespiritual.appspot.com",
    messagingSenderId: "93851149213",
    appId: "1:93851149213:web:5816335e8b9e8d6314c574"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {

    console.log(
        "[sw.js] Notificación recibida:",
        payload
    );

    const notificationTitle =
        payload.notification?.title || "Radio Cristiana Espiritual";

    const notificationOptions = {

        body:
            payload.notification?.body ||
            "Tienes un nuevo mensaje",

        icon:
            new URL(
                "icon.png",
                self.registration.scope
            ).href,

        badge:
            new URL(
                "icon.png",
                self.registration.scope
            ).href,

        data: {
            url:
                payload.data?.url ||
                "./"
        }

    };

    return self.registration.showNotification(
        notificationTitle,
        notificationOptions
    );

});
const urlsToCache = [

    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.json",

    "./icon.png",
    "./portada.jpg",
    "./intro.jpeg",

    "./yoteseguire.jpeg",
    "./laobramaravillosa.jpeg"
];

/* =========================
   INSTALL
========================= */

self.addEventListener("install", (event) => {

    self.skipWaiting();

    event.waitUntil(

        caches.open(CACHE_NAME)
            .then(cache => {

                return cache.addAll(urlsToCache);
            })
    );
});

/* =========================
   ACTIVATE
========================= */

self.addEventListener("activate", (event) => {

    event.waitUntil(

        caches.keys().then(cacheNames => {

            return Promise.all(

                cacheNames.map(cache => {

                    if(cache !== CACHE_NAME){

                        return caches.delete(cache);
                    }
                })
            );
        }).then(() => clients.claim())
    );
});

/* =========================
   FETCH
========================= */

self.addEventListener("fetch", (event) => {

    if(event.request.method !== "GET"){
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then(response => {

                const responseClone = response.clone();

                if(response.status === 200){
                    caches.open(CACHE_NAME)
                        .then(cache => {
                            cache.put(event.request, responseClone);
                        });
                }

                return response;
            })
            .catch(() => {
                return caches.match(event.request);
            })
    );

});
/* =========================
   ABRIR RADIO AL TOCAR NOTIFICACIÓN
========================= */

self.addEventListener("notificationclick", (event) => {

    event.notification.close();

    const url = new URL(
        event.notification.data?.url || "./",
        self.registration.scope
    ).href;

    event.waitUntil(

        clients.matchAll({
            type: "window",
            includeUncontrolled: true
        }).then((clientList) => {

            for (const client of clientList) {

                if (client.url.startsWith(self.registration.scope)) {

                    return client.focus();
                }
            }

            return clients.openWindow(url);

        })

    );

});
