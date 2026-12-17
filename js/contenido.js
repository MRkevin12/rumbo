// contenido.js — Las ciudades, las escenas y sus frases. Aquí se agrega contenido nuevo.
//
// Cada escena tiene:
//   frases  oye(...) = te la dicen a ti · di(...) = la dices tú. El id sale del orden: agrega al FINAL,
//           no en medio, o el repaso guardado de la persona apuntaría a otra frase.
//   molde   una frase con un hueco (___) y piezas para cambiarlo: se nota el patrón sin estudiar la regla.
//   charla  turnos. Cada turno: lo que te dicen y 3 respuestas:
//           bien(en, es, [reacción]) · raro(en, es, nota): se entiende, pero hay una forma mejor
//           mal(en, es, nota): no responde a lo que preguntaron; se intenta otra vez.
// {nombre} y {pais} se cambian por los de la persona. Las traducciones evitan suponer el género de quien la usa.

export const TEMAS = {
    ser: "Presentarte (I'm, it's, are you…?)",
    presente: "Presente simple (I live, do you…?)",
    ahora: "Lo que pasa ahora (I'm looking for…)",
    pasado: "Pasado (I went, did you…?)",
    futuro: "Planes y futuro (I'm going to, I'll)",
    pedir: "Pedir cosas (can I, could you)",
    lugares: "Ubicar cosas (where is, there is)",
    deber: "Consejos y obligaciones (should, have to)",
    experiencias: "Experiencias (have you ever…?)",
};

const oye = (en, es, tema) => ({ en, es, tema, de: "ellos" });
const di = (en, es, tema) => ({ en, es, tema, de: "tu" });
const bien = (en, es, reaccion) => ({ tipo: "bien", en, es, reaccion });
const raro = (en, es, nota) => ({ tipo: "raro", en, es, nota });
const mal = (en, es, nota) => ({ tipo: "mal", en, es, nota });

export const CIUDADES = [
{
    id: "nyc", nombre: "Nueva York", codigo: "JFK", acento: "en-US",
    escenas: [
    {
        id: "inmigracion", titulo: "Inmigración", icono: "pasaporte",
        meta: "Pasar el control y explicar a qué vienes.",
        quien: "Oficial Harris", tono: 0.85,
        frases: [
            oye("What's the purpose of your trip?", "¿Cuál es el motivo de su viaje?", "ser"),
            di("I'm here on vacation.", "Vengo de vacaciones.", "ser"),
            oye("How long are you going to stay?", "¿Cuánto tiempo se va a quedar?", "futuro"),
            di("I'm going to stay for ten days.", "Me voy a quedar diez días.", "futuro"),
            oye("Where are you staying?", "¿Dónde se está quedando?", "ahora"),
            di("I'm staying at a hotel in Manhattan.", "Me estoy quedando en un hotel en Manhattan.", "ahora"),
            di("Could you repeat that, please?", "¿Podría repetir eso, por favor?", "pedir"),
        ],
        molde: {
            en: "I'm going to ___.", es: "Voy a ___.",
            piezas: [["stay for ten days", "quedarme diez días"], ["visit a friend", "visitar a un amigo"], ["see the city", "ver la ciudad"], ["travel by train", "viajar en tren"], ["take a lot of pictures", "tomar muchas fotos"]],
        },
        charla: [
            { en: "Good afternoon. Your passport, please.", es: "Buenas tardes. Su pasaporte, por favor.", opciones: [
                bien("Here you are.", "Aquí tiene.", ["Thank you.", "Gracias."]),
                raro("Take it.", "Tómelo.", "Se entiende, pero suena brusco. Al entregar algo se dice «Here you are»."),
                mal("I'm fine, thanks.", "Estoy bien, gracias.", "Eso responde a «How are you?». Aquí te pidieron el pasaporte."),
            ] },
            { en: "What's the purpose of your trip?", es: "¿Cuál es el motivo de su viaje?", opciones: [
                bien("I'm here on vacation.", "Vengo de vacaciones.", ["Nice. You picked a good time.", "Qué bien. Eligió una buena época."]),
                bien("I'm visiting a friend.", "Vengo a visitar a un amigo.", ["I see. That's nice.", "Ya veo. Qué bien."]),
                mal("By plane, from {pais}.", "En avión, desde {pais}.", "Eso dice cómo llegaste. «Purpose» pregunta para qué vienes."),
            ] },
            { en: "How long are you going to stay?", es: "¿Cuánto tiempo se va a quedar?", opciones: [
                bien("I'm going to stay for ten days.", "Me voy a quedar diez días."),
                raro("Ten days I stay.", "Diez días me quedo.", "Se entiende. Más natural: «I'm going to stay for ten days», o solo «Ten days»."),
                mal("At a hotel.", "En un hotel.", "«How long» pregunta cuánto tiempo, no dónde."),
            ] },
            { en: "And where are you staying?", es: "¿Y dónde se está quedando?", opciones: [
                bien("I'm staying at a hotel in Manhattan.", "Me estoy quedando en un hotel en Manhattan."),
                bien("At my friend's apartment, in Queens.", "En el apartamento de mi amigo, en Queens."),
                mal("Until the twentieth.", "Hasta el veinte.", "Eso dice hasta cuándo. «Where» pregunta el lugar."),
            ] },
            { en: "All right. Look at the camera, please.", es: "Muy bien. Mire a la cámara, por favor.", opciones: [
                bien("Like this?", "¿Así?", ["Perfect. Welcome to the United States!", "Perfecto. ¡Le damos la bienvenida a Estados Unidos!"]),
                bien("Sorry, could you repeat that, please?", "Perdón, ¿podría repetir eso, por favor?", ["Look here, at the camera. Perfect. Welcome!", "Mire aquí, a la cámara. Perfecto. ¡Le damos la bienvenida!"]),
                mal("No, thanks.", "No, gracias.", "No es un ofrecimiento: te pidió mirar a la cámara."),
            ] },
        ],
    },
    {
        id: "taxi", titulo: "El taxi", icono: "taxi",
        meta: "Decir a dónde vas, preguntar cuánto cuesta y pagar.",
        quien: "Marcus, taxista", tono: 0.95,
        frases: [
            oye("Where are you going?", "¿A dónde va?", "ahora"),
            di("Could you take me to this address?", "¿Podría llevarme a esta dirección?", "pedir"),
            di("How much is it to Manhattan?", "¿Cuánto cuesta hasta Manhattan?", "ser"),
            oye("It takes about forty minutes.", "Toma unos cuarenta minutos.", "presente"),
            di("Can I pay by card?", "¿Puedo pagar con tarjeta?", "pedir"),
            di("You can stop here, please.", "Puede parar aquí, por favor.", "pedir"),
            oye("Do you need help with your bags?", "¿Necesita ayuda con sus maletas?", "presente"),
        ],
        molde: {
            en: "Could you ___, please?", es: "¿Podría ___, por favor?",
            piezas: [["take me to the hotel", "llevarme al hotel"], ["open the trunk", "abrir el maletero"], ["wait a minute", "esperar un minuto"], ["turn down the music", "bajarle a la música"], ["stop here", "parar aquí"]],
        },
        charla: [
            { en: "Hey there! Where are you going?", es: "¡Hola! ¿A dónde va?", opciones: [
                bien("Could you take me to this address, please?", "¿Podría llevarme a esta dirección, por favor?", ["Let me see. Sure, no problem.", "A ver. Claro, sin problema."]),
                bien("To the Riverside Hotel, please.", "Al hotel Riverside, por favor.", ["The Riverside? I know it. Let's go.", "¿El Riverside? Lo conozco. Vamos."]),
                mal("I'm going to stay for ten days.", "Me voy a quedar diez días.", "Eso le servía al oficial. El taxista pregunta a dónde vas."),
            ] },
            { en: "Do you need help with your bags?", es: "¿Necesita ayuda con sus maletas?", opciones: [
                bien("Yes, please. This one is heavy.", "Sí, por favor. Esta pesa mucho.", ["Wow, you're right! Got it.", "¡Uy, es verdad! Listo."]),
                bien("No, thanks. I've got it.", "No, gracias. Yo puedo.", ["OK, great.", "Bueno, perfecto."]),
                raro("Yes, I need.", "Sí, necesito.", "Se entiende. Lo natural es «Yes, please» o «Yes, I do»."),
            ] },
            { en: "So, is this your first time here?", es: "¿Y es su primera vez aquí?", opciones: [
                bien("Yes, it is. I'm really excited.", "Sí. Tengo mucha emoción.", ["You're going to love it.", "Le va a encantar."]),
                raro("Yes, I'm first time.", "Sí, soy primera vez.", "Se entiende. Más natural: «Yes, it's my first time»."),
                mal("It takes forty minutes.", "Toma cuarenta minutos.", "Eso es tiempo de viaje. Te preguntó si ya habías venido."),
            ] },
            { en: "OK, we're almost there. Is this the place?", es: "Bueno, ya casi llegamos. ¿Es aquí?", opciones: [
                bien("Yes. You can stop here, please.", "Sí. Puede parar aquí, por favor."),
                bien("No, it's the next building.", "No, es el siguiente edificio.", ["The next one. OK, here we are.", "El siguiente. Bien, llegamos."]),
                mal("Yes, I do.", "Sí, lo hago.", "Con «Is this…?» se responde «Yes, it is»."),
            ] },
            { en: "That's sixty-five dollars.", es: "Son sesenta y cinco dólares.", opciones: [
                bien("Can I pay by card?", "¿Puedo pagar con tarjeta?", ["Sure, right there on the screen.", "Claro, ahí en la pantalla."]),
                bien("Here you are. Keep the change.", "Aquí tiene. Quédese con el cambio.", ["Thanks a lot! Enjoy New York!", "¡Muchas gracias! ¡Disfrute Nueva York!"]),
                mal("How long is it?", "¿Cuánto dura?", "Ya te dijo el precio; ahora toca pagar."),
            ] },
        ],
    },
    {
        id: "hotel", titulo: "El hotel", icono: "cama",
        meta: "Registrarte, preguntar por el desayuno y pedir algo para tu habitación.",
        quien: "Grace, recepcionista", tono: 1.1,
        frases: [
            oye("Do you have a reservation?", "¿Tiene una reserva?", "presente"),
            di("I have a reservation under {nombre}.", "Tengo una reserva a nombre de {nombre}.", "presente"),
            di("What time is breakfast?", "¿A qué hora es el desayuno?", "ser"),
            oye("Your room is on the third floor.", "Su habitación está en el tercer piso.", "lugares"),
            di("Could I have another towel, please?", "¿Me podría dar otra toalla, por favor?", "pedir"),
            oye("The elevator is next to the restaurant.", "El ascensor está al lado del restaurante.", "lugares"),
            di("The shower isn't working.", "La ducha no está funcionando.", "ahora"),
        ],
        molde: {
            en: "Could I have ___, please?", es: "¿Me podría dar ___, por favor?",
            piezas: [["another towel", "otra toalla"], ["the Wi-Fi password", "la clave del wifi"], ["a room with a view", "una habitación con vista"], ["an extra key", "una llave adicional"], ["some water", "un poco de agua"]],
        },
        charla: [
            { en: "Good evening! Do you have a reservation?", es: "¡Buenas noches! ¿Tiene una reserva?", opciones: [
                bien("Yes, I do. It's under {nombre}.", "Sí. Está a nombre de {nombre}.", ["Perfect, I have it right here.", "Perfecto, aquí la tengo."]),
                bien("Yes, I have a reservation for five nights.", "Sí, tengo una reserva para cinco noches.", ["Let me check. Yes, here it is.", "Déjeme revisar. Sí, aquí está."]),
                raro("Yes, I am.", "Sí, soy.", "Se entiende. Con «Do you…?» se responde «Yes, I do»."),
            ] },
            { en: "Could I see your passport, please?", es: "¿Me permite su pasaporte, por favor?", opciones: [
                bien("Of course. Here you are.", "Claro. Aquí tiene."),
                bien("Sure. Just a moment, please.", "Claro. Un momento, por favor.", ["Take your time.", "Con calma."]),
                mal("Yes, you are.", "Sí, usted es.", "Te pidió ver el pasaporte: basta con «Sure, here you are»."),
            ] },
            { en: "Thank you. Your room is on the third floor. Do you have any questions?", es: "Gracias. Su habitación está en el tercer piso. ¿Tiene alguna pregunta?", opciones: [
                bien("Yes. What time is breakfast?", "Sí. ¿A qué hora es el desayuno?", ["From seven to ten, right over there.", "De siete a diez, justo allá."]),
                bien("Where is the elevator?", "¿Dónde está el ascensor?", ["It's next to the restaurant.", "Está al lado del restaurante."]),
                raro("What hour is the breakfast?", "¿Qué hora es el desayuno?", "Se entiende. Lo natural es «What time is breakfast?»."),
            ] },
            { en: "Front desk, good evening. How can I help you?", es: "Recepción, buenas noches. ¿En qué le ayudo?", opciones: [
                bien("Hi. The shower isn't working.", "Hola. La ducha no está funcionando.", ["I'm so sorry. I'll send someone right away.", "Lo siento mucho. Enseguida envío a alguien."]),
                bien("Hi. Could I have another towel, please?", "Hola. ¿Me podría dar otra toalla, por favor?", ["Of course. I'll send one up.", "Claro. Le envío una."]),
                mal("I can help you.", "Yo le puedo ayudar.", "Es al revés: ella te ofrece ayuda a ti."),
            ] },
            { en: "Is there anything else you need tonight?", es: "¿Necesita algo más esta noche?", opciones: [
                bien("No, that's all. Thank you very much.", "No, eso es todo. Muchas gracias.", ["You're welcome. Good night!", "Con gusto. ¡Buenas noches!"]),
                raro("No, nothing more. Bye.", "No, nada más. Chao.", "Correcto, pero algo seco. «No, that's all. Thank you» suena más amable."),
                mal("Good morning!", "¡Buenos días!", "Es de noche, y te preguntó si necesitas algo más."),
            ] },
        ],
    },
    {
        id: "cafe", titulo: "El café", icono: "taza",
        meta: "Pedir algo de tomar y de comer, tal como lo quieres.",
        quien: "Zoe, barista", tono: 1.2,
        frases: [
            oye("What can I get you?", "¿Qué le sirvo?", "pedir"),
            di("Can I have a coffee with milk, please?", "¿Me da un café con leche, por favor?", "pedir"),
            oye("What size would you like?", "¿Qué tamaño quiere?", "pedir"),
            di("I'd like a small one.", "Quisiera uno pequeño.", "pedir"),
            oye("For here or to go?", "¿Para tomar aquí o para llevar?", "ser"),
            di("To go, please.", "Para llevar, por favor.", "ser"),
            di("I don't eat meat.", "No como carne.", "presente"),
        ],
        molde: {
            en: "Can I have ___, please?", es: "¿Me da ___, por favor?",
            piezas: [["a small coffee", "un café pequeño"], ["a glass of water", "un vaso de agua"], ["a cheese sandwich", "un sándwich de queso"], ["the same", "lo mismo"], ["a receipt", "un recibo"]],
        },
        charla: [
            { en: "Hi! What can I get you?", es: "¡Hola! ¿Qué le sirvo?", opciones: [
                bien("Can I have a coffee with milk, please?", "¿Me da un café con leche, por favor?", ["Sure thing!", "¡Claro!"]),
                bien("I'd like a hot chocolate, please.", "Quisiera un chocolate caliente, por favor.", ["Good choice!", "¡Buena elección!"]),
                raro("Give me a coffee.", "Deme un café.", "Se entiende, pero suena a orden. «Can I have…, please?» es lo normal."),
            ] },
            { en: "What size would you like? Small, medium, or large?", es: "¿Qué tamaño quiere? ¿Pequeño, mediano o grande?", opciones: [
                bien("I'd like a small one.", "Quisiera uno pequeño."),
                bien("Medium, please.", "Mediano, por favor."),
                mal("Yes, please.", "Sí, por favor.", "Te dio tres opciones: hay que elegir una."),
            ] },
            { en: "Anything to eat?", es: "¿Algo de comer?", opciones: [
                bien("Do you have anything without meat?", "¿Tiene algo sin carne?", ["Yes, the cheese sandwich is really good.", "Sí, el sándwich de queso es muy bueno."]),
                bien("No, thanks. Just the drink.", "No, gracias. Solo la bebida.", ["No problem.", "No hay problema."]),
                raro("I no eat meat.", "Yo no como carne.", "Se entiende. Más natural: «I don't eat meat»."),
            ] },
            { en: "For here or to go?", es: "¿Para tomar aquí o para llevar?", opciones: [
                bien("To go, please.", "Para llevar, por favor."),
                bien("For here, please.", "Para tomar aquí, por favor.", ["Great, there's a table by the window.", "Perfecto, hay una mesa junto a la ventana."]),
                mal("I'm going to Manhattan.", "Voy a Manhattan.", "«To go» no pregunta a dónde vas: significa «para llevar»."),
            ] },
            { en: "That's eight fifty. Can I get a name for the order?", es: "Son ocho con cincuenta. ¿Me da un nombre para el pedido?", opciones: [
                bien("It's {nombre}.", "Es {nombre}.", ["Thanks, {nombre}! It'll be ready in a minute.", "¡Gracias, {nombre}! Está listo en un minuto."]),
                bien("{nombre}. Could I have a receipt, please?", "{nombre}. ¿Me da un recibo, por favor?", ["Of course, here you go.", "Claro, aquí tiene."]),
                mal("Coffee.", "Café.", "Pide tu nombre, para llamarte cuando esté listo."),
            ] },
        ],
    },
    ],
},
{
    id: "lon", nombre: "Londres", codigo: "LHR", acento: "en-GB",
    escenas: [
    {
        id: "calle", titulo: "Preguntar el camino", icono: "senal",
        meta: "Parar a alguien en la calle y entender por dónde ir.",
        quien: "Una señora en la calle", tono: 1.1,
        frases: [
            di("Excuse me, I'm looking for the museum.", "Disculpe, estoy buscando el museo.", "ahora"),
            oye("Go straight ahead and turn left.", "Siga derecho y gire a la izquierda.", "lugares"),
            oye("It's on the right, across from the park.", "Está a la derecha, frente al parque.", "lugares"),
            di("Is it far from here?", "¿Está lejos de aquí?", "lugares"),
            oye("It's a ten-minute walk.", "Son diez minutos caminando.", "ser"),
            di("Is there a bank near here?", "¿Hay un banco cerca de aquí?", "lugares"),
            di("Could you show me on the map?", "¿Me lo podría mostrar en el mapa?", "pedir"),
        ],
        molde: {
            en: "Is there ___ near here?", es: "¿Hay ___ cerca de aquí?",
            piezas: [["a bank", "un banco"], ["a pharmacy", "una farmacia"], ["a supermarket", "un supermercado"], ["a bus stop", "una parada de bus"], ["a public toilet", "un baño público"]],
        },
        charla: [
            { en: "Hello, dear. Are you lost?", es: "Hola. ¿Se perdió?", opciones: [
                bien("Yes. I'm looking for the museum.", "Sí. Estoy buscando el museo.", ["Ah, the museum! It's lovely.", "¡Ah, el museo! Es precioso."]),
                bien("A little. Where is the museum?", "Un poco. ¿Dónde está el museo?", ["The museum? Let me think.", "¿El museo? Déjeme pensar."]),
                raro("Yes, I search the museum.", "Sí, busco el museo.", "Se entiende. Para algo que buscas ahora: «I'm looking for the museum»."),
            ] },
            { en: "Go straight ahead and turn left at the traffic lights.", es: "Siga derecho y gire a la izquierda en el semáforo.", opciones: [
                bien("Straight ahead, then left. Is it far?", "Derecho y luego a la izquierda. ¿Está lejos?", ["Not at all. It's a ten-minute walk.", "Para nada. Son diez minutos caminando."]),
                bien("Sorry, could you show me on the map?", "Perdón, ¿me lo podría mostrar en el mapa?", ["Of course. We're here, and the museum is there.", "Claro. Estamos aquí y el museo está allá."]),
                mal("Straight ahead, then right?", "¿Derecho y luego a la derecha?", "Ojo: dijo «left», que es izquierda. «Right» es derecha."),
            ] },
            { en: "It's on the right, across from the park. You can't miss it.", es: "Está a la derecha, frente al parque. No tiene pérdida.", opciones: [
                bien("Great. Is there a café near the museum?", "Genial. ¿Hay un café cerca del museo?", ["Yes, there's a nice one inside.", "Sí, hay uno muy bueno adentro."]),
                bien("Across from the park. Got it.", "Frente al parque. Entendido."),
                mal("Yes, I miss it a lot.", "Sí, lo extraño mucho.", "«You can't miss it» quiere decir que es muy fácil de encontrar."),
            ] },
            { en: "Where are you from, by the way?", es: "Por cierto, ¿de dónde es?", opciones: [
                bien("I'm from {pais}.", "Soy de {pais}.", ["How wonderful! I'd love to visit.", "¡Qué maravilla! Me encantaría ir."]),
                raro("I come of {pais}.", "Vengo de {pais}.", "Casi. Se dice «I'm from {pais}» o «I come from {pais}»."),
                mal("I'm at the hotel.", "Estoy en el hotel.", "Eso dice dónde estás. «Where are you from?» pregunta tu país."),
            ] },
            { en: "Well, enjoy your visit!", es: "Bueno, ¡disfrute su visita!", opciones: [
                bien("Thank you so much for your help.", "Muchas gracias por su ayuda.", ["My pleasure. Bye-bye!", "Con mucho gusto. ¡Adiós!"]),
                bien("Thanks! Have a lovely day.", "¡Gracias! Que tenga un lindo día.", ["You too, dear!", "¡Igualmente!"]),
                mal("I'm sorry.", "Lo siento.", "No hay nada que lamentar: aquí se agradece."),
            ] },
        ],
    },
    {
        id: "metro", titulo: "El metro", icono: "tren",
        meta: "Comprar el tiquete y saber qué línea tomar.",
        quien: "Sam, de la estación", tono: 0.95,
        frases: [
            di("I'd like a ticket to Camden Town.", "Quisiera un tiquete a Camden Town.", "pedir"),
            oye("Single or return?", "¿Solo ida o ida y vuelta?", "ser"),
            di("Which line do I take?", "¿Qué línea tomo?", "presente"),
            oye("You have to change at Green Park.", "Tiene que hacer transbordo en Green Park.", "deber"),
            di("Does this train go to the airport?", "¿Este tren va al aeropuerto?", "presente"),
            oye("The next train leaves in five minutes.", "El próximo tren sale en cinco minutos.", "presente"),
            oye("Mind the gap.", "Cuidado con el espacio entre el tren y el andén.", "deber"),
        ],
        molde: {
            en: "Does this train go to ___?", es: "¿Este tren va ___?",
            piezas: [["the airport", "al aeropuerto"], ["the city centre", "al centro"], ["London Bridge", "a London Bridge"], ["the stadium", "al estadio"], ["Green Park", "a Green Park"]],
        },
        charla: [
            { en: "Morning. Can I help you?", es: "Buenos días. ¿Le ayudo?", opciones: [
                bien("Yes, I'd like a ticket to Camden Town, please.", "Sí, quisiera un tiquete a Camden Town, por favor.", ["Camden Town, OK.", "Camden Town, bien."]),
                bien("Yes. How do I get to Camden Town?", "Sí. ¿Cómo llego a Camden Town?", ["Easy. You can take the Tube. You need a ticket first.", "Fácil. Puede tomar el metro. Primero necesita un tiquete."]),
                mal("No, I can't.", "No, no puedo.", "Te está ofreciendo ayuda. «Yes, please» es un buen comienzo."),
            ] },
            { en: "Single or return?", es: "¿Solo ida o ida y vuelta?", opciones: [
                bien("Return, please.", "Ida y vuelta, por favor."),
                bien("Single, please.", "Solo ida, por favor."),
                mal("No, I have a girlfriend.", "No, tengo novia.", "Aquí «single» no es soltero: es un tiquete solo de ida."),
            ] },
            { en: "There you go. Platform two.", es: "Aquí tiene. Andén dos.", opciones: [
                bien("Thanks. Do I have to change trains?", "Gracias. ¿Tengo que cambiar de tren?", ["Yes, you have to change once. It's easy.", "Sí, tiene que cambiar una vez. Es fácil."]),
                bien("Which line do I take?", "¿Qué línea tomo?", ["The Northern line. It's the black one on the map.", "La línea Northern. Es la negra en el mapa."]),
                raro("What line I take?", "¿Qué línea yo tomo?", "Se entiende. Más natural: «Which line do I take?»."),
            ] },
            { en: "Hurry up! The next train leaves in two minutes.", es: "¡Apúrese! El próximo tren sale en dos minutos.", opciones: [
                bien("Oh no! Where is platform two?", "¡Ay, no! ¿Dónde está el andén dos?", ["Down the stairs, on the left.", "Bajando las escaleras, a la izquierda."]),
                bien("Two minutes? Thank you!", "¿Dos minutos? ¡Gracias!"),
                mal("No, at two o'clock.", "No, a las dos en punto.", "Dijo «in two minutes»: faltan dos minutos, no es una hora."),
            ] },
            { en: "Mind the gap, and have a good trip!", es: "Cuidado con el espacio al subir, ¡y buen viaje!", opciones: [
                bien("Thanks, you've been very helpful!", "¡Gracias, me ayudó mucho!", ["Anytime!", "¡Cuando quiera!"]),
                bien("Thank you. Bye!", "Gracias. ¡Adiós!", ["Bye!", "¡Adiós!"]),
                mal("I don't have a gap.", "No tengo un espacio.", "Es un aviso: cuidado con el hueco entre el tren y el andén."),
            ] },
        ],
    },
    {
        id: "restaurante", titulo: "El restaurante", icono: "cubiertos",
        meta: "Pedir mesa, ordenar y pedir la cuenta.",
        quien: "Oliver, mesero", tono: 0.9,
        frases: [
            di("A table for two, please.", "Una mesa para dos, por favor.", "pedir"),
            oye("Are you ready to order?", "¿Ya quieren ordenar?", "ser"),
            di("What do you recommend?", "¿Qué me recomienda?", "presente"),
            di("I'll have the chicken.", "Voy a pedir el pollo.", "futuro"),
            di("I'm allergic to nuts.", "Tengo alergia a los frutos secos.", "ser"),
            oye("How was everything?", "¿Cómo estuvo todo?", "pasado"),
            di("Could we have the bill, please?", "¿Nos trae la cuenta, por favor?", "pedir"),
            oye("Do you have any allergies?", "¿Tiene alguna alergia?", "presente"),
        ],
        molde: {
            en: "I'll have ___.", es: "Voy a pedir ___.",
            piezas: [["the chicken", "el pollo"], ["the soup", "la sopa"], ["a glass of red wine", "una copa de vino tinto"], ["the fish and chips", "el pescado con papas"], ["the same", "lo mismo"]],
        },
        charla: [
            { en: "Good evening. How many people?", es: "Buenas noches. ¿Cuántas personas?", opciones: [
                bien("A table for two, please.", "Una mesa para dos, por favor.", ["This way, please.", "Por aquí, por favor."]),
                raro("We are two.", "Somos dos.", "Se entiende. Lo más usado es «A table for two, please»."),
                mal("Twenty pounds.", "Veinte libras.", "«How many people» pregunta cuántas personas, no dinero."),
            ] },
            { en: "Here's the menu. Can I get you something to drink?", es: "Aquí está el menú. ¿Les traigo algo de tomar?", opciones: [
                bien("Just water, please.", "Solo agua, por favor.", ["Of course. One moment.", "Claro. Un momento."]),
                bien("Could I have an orange juice?", "¿Me podría dar un jugo de naranja?", ["Certainly.", "Por supuesto."]),
                mal("Yes, I drink.", "Sí, yo bebo.", "Te pregunta qué quieres tomar ahora: dile la bebida."),
            ] },
            { en: "Are you ready to order?", es: "¿Ya quieren ordenar?", opciones: [
                bien("Yes. I'll have the chicken, please.", "Sí. Voy a pedir el pollo, por favor.", ["Excellent choice.", "Excelente elección."]),
                bien("Not yet. What do you recommend?", "Todavía no. ¿Qué me recomienda?", ["The fish and chips. It's our best dish.", "El pescado con papas. Es nuestro mejor plato."]),
                raro("I want the chicken.", "Quiero el pollo.", "Correcto, pero directo. «I'll have the chicken, please» suena mejor."),
            ] },
            { en: "Do you have any allergies?", es: "¿Tiene alguna alergia?", opciones: [
                bien("Yes, I'm allergic to nuts.", "Sí, tengo alergia a los frutos secos.", ["Thank you for telling me. I'll let the kitchen know.", "Gracias por avisarme. Se lo digo a la cocina."]),
                bien("No, I can eat everything.", "No, puedo comer de todo.", ["Lovely.", "Perfecto."]),
                mal("Yes, I'm hungry.", "Sí, tengo hambre.", "«Allergies» son alergias. Es importante entender esta pregunta."),
            ] },
            { en: "How was everything?", es: "¿Cómo estuvo todo?", opciones: [
                bien("It was delicious. Could we have the bill, please?", "Estuvo delicioso. ¿Nos trae la cuenta, por favor?", ["Of course. I'll bring it right away.", "Claro. Se la traigo enseguida."]),
                raro("It is very rich.", "Está muy rico.", "En comida, «rich» es pesado o con mucha grasa. Si te gustó: «It was delicious»."),
                mal("I'm fine, and you?", "Estoy bien, ¿y usted?", "Pregunta por la comida, no por ti."),
            ] },
        ],
    },
    {
        id: "tienda", titulo: "La tienda", icono: "camiseta",
        meta: "Buscar tu talla, probarte algo y volver a reclamar.",
        quien: "Priya, vendedora", tono: 1.15,
        frases: [
            di("I'm just looking, thanks.", "Solo estoy mirando, gracias.", "ahora"),
            di("Do you have this in a medium?", "¿Tiene esto en talla M?", "presente"),
            di("Can I try this on?", "¿Me puedo probar esto?", "pedir"),
            oye("The fitting rooms are at the back.", "Los probadores están al fondo.", "lugares"),
            di("It's too expensive.", "Es demasiado caro.", "ser"),
            di("I bought this yesterday.", "Compré esto ayer.", "pasado"),
            oye("Did you keep the receipt?", "¿Guardó el recibo?", "pasado"),
            oye("How does it fit?", "¿Cómo le queda?", "presente"),
        ],
        molde: {
            en: "Do you have this in ___?", es: "¿Tiene esto en ___?",
            piezas: [["a medium", "talla M"], ["a bigger size", "una talla más grande"], ["a smaller size", "una talla más pequeña"], ["black", "negro"], ["another colour", "otro color"]],
        },
        charla: [
            { en: "Hi! Do you need any help?", es: "¡Hola! ¿Necesita ayuda?", opciones: [
                bien("I'm just looking, thanks.", "Solo estoy mirando, gracias.", ["No worries. I'm here if you need me.", "No hay problema. Aquí estoy si me necesita."]),
                bien("Yes. I'm looking for a jacket.", "Sí. Estoy buscando una chaqueta.", ["Jackets are right over here.", "Las chaquetas están por aquí."]),
                mal("Yes, I can help.", "Sí, yo puedo ayudar.", "Ella te ofrece ayuda a ti."),
            ] },
            { en: "This jacket is really nice. What size are you?", es: "Esta chaqueta es muy linda. ¿Qué talla es?", opciones: [
                bien("Medium, I think. Can I try it on?", "M, creo. ¿Me la puedo probar?", ["Of course. The fitting rooms are at the back.", "Claro. Los probadores están al fondo."]),
                raro("I have medium.", "Tengo mediana.", "Se entiende. Se dice «I'm a medium»."),
                mal("I'm thirty years old.", "Tengo treinta años.", "«Size» es la talla, no la edad."),
            ] },
            { en: "How does it fit?", es: "¿Cómo le queda?", opciones: [
                bien("It's too big. Do you have a smaller size?", "Es demasiado grande. ¿Tiene una talla más pequeña?", ["Let me check. Yes, here you are.", "Déjeme ver. Sí, aquí tiene."]),
                bien("It fits perfectly. How much is it?", "Me queda perfecta. ¿Cuánto cuesta?", ["It's sixty pounds.", "Cuesta sesenta libras."]),
                mal("It's at the back.", "Está al fondo.", "«How does it fit?» pregunta si te queda bien."),
            ] },
            { en: "Great. Would you like to pay now?", es: "Muy bien. ¿Quiere pagar ahora?", opciones: [
                bien("Yes, I'll take it. Can I pay by card?", "Sí, me la llevo. ¿Puedo pagar con tarjeta?", ["Sure, just tap here. See you!", "Claro, acérquela aquí. ¡Hasta luego!"]),
                bien("Yes, please. And could I have the receipt?", "Sí, por favor. ¿Y me podría dar el recibo?", ["Of course. Here you are. Bye!", "Claro. Aquí tiene. ¡Adiós!"]),
                raro("Yes, I buy it.", "Sí, la compro.", "Se entiende. Cuando decides en el momento: «I'll take it»."),
            ] },
            { en: "Hello again! Is there a problem with the jacket?", es: "¡Hola otra vez! ¿Hay un problema con la chaqueta?", opciones: [
                bien("Yes. I bought it yesterday, but the zip is broken.", "Sí. La compré ayer, pero el cierre está dañado.", ["Oh, I'm sorry! I'll change it for you right now.", "¡Ay, lo siento! Se la cambio ahora mismo."]),
                raro("Yes. I buy it yesterday and it is bad.", "Sí. La compro ayer y está mala.", "Se entiende. Como fue ayer: «I bought it yesterday»."),
                mal("No, I'm just looking.", "No, solo estoy mirando.", "Volviste porque el cierre está dañado: cuéntale qué pasó."),
            ] },
        ],
    },
    ],
},
{
    id: "yyz", nombre: "Toronto", codigo: "YYZ", acento: "en-CA",
    escenas: [
    {
        id: "farmacia", titulo: "La farmacia", icono: "cruz",
        meta: "Explicar qué te duele y entender cómo tomar el medicamento.",
        quien: "Señora Chen, farmacéutica", tono: 1.05,
        frases: [
            di("I don't feel well.", "No me siento bien.", "presente"),
            di("I have a headache.", "Tengo dolor de cabeza.", "presente"),
            oye("When did it start?", "¿Cuándo empezó?", "pasado"),
            di("It started last night.", "Empezó anoche.", "pasado"),
            oye("You should drink a lot of water.", "Debería tomar mucha agua.", "deber"),
            oye("Take one every eight hours.", "Tome una cada ocho horas.", "deber"),
            di("Do I have to see a doctor?", "¿Tengo que ir al médico?", "deber"),
        ],
        molde: {
            en: "I have ___.", es: "Tengo ___.",
            piezas: [["a headache", "dolor de cabeza"], ["a fever", "fiebre"], ["a sore throat", "dolor de garganta"], ["a stomachache", "dolor de estómago"], ["a cold", "un resfriado"]],
        },
        charla: [
            { en: "Hello. What can I do for you?", es: "Hola. ¿En qué le puedo ayudar?", opciones: [
                bien("I don't feel well. I have a headache.", "No me siento bien. Tengo dolor de cabeza.", ["I'm sorry to hear that.", "Lamento escucharlo."]),
                bien("I need something for a sore throat.", "Necesito algo para el dolor de garganta.", ["OK, let me ask you a few questions.", "Bien, déjeme hacerle unas preguntas."]),
                raro("Me hurts the head.", "Me duele la cabeza.", "Se entiende. Se dice «I have a headache» o «My head hurts»."),
            ] },
            { en: "When did it start?", es: "¿Cuándo empezó?", opciones: [
                bien("It started last night.", "Empezó anoche."),
                bien("Two days ago, on the plane.", "Hace dos días, en el avión."),
                mal("For two days more.", "Por dos días más.", "Pregunta cuándo empezó: «Two days ago» es hace dos días."),
            ] },
            { en: "Do you have a fever?", es: "¿Tiene fiebre?", opciones: [
                bien("No, I don't think so.", "No, creo que no.", ["That's good.", "Qué bueno."]),
                bien("Yes, a little.", "Sí, un poco.", ["OK. Then you should rest today.", "Bien. Entonces debería descansar hoy."]),
                raro("No, I'm not.", "No, no estoy.", "Se entiende. Con «Do you have…?» se responde «No, I don't»."),
            ] },
            { en: "Take one of these every eight hours, with food.", es: "Tome una de estas cada ocho horas, con comida.", opciones: [
                bien("One every eight hours, with food. OK.", "Una cada ocho horas, con comida. Bien.", ["Exactly. And you should drink a lot of water.", "Exacto. Y debería tomar mucha agua."]),
                bien("Sorry, how often?", "Perdón, ¿cada cuánto?", ["Every eight hours. Three times a day.", "Cada ocho horas. Tres veces al día."]),
                mal("Eight every hour. OK.", "Ocho cada hora. Bien.", "¡Cuidado! Es una cada ocho horas. Repetir lo que entendiste evita errores así."),
            ] },
            { en: "Do you have any other questions?", es: "¿Tiene alguna otra pregunta?", opciones: [
                bien("Yes. Do I have to see a doctor?", "Sí. ¿Tengo que ir al médico?", ["Only if you don't feel better in two days.", "Solo si no se siente mejor en dos días."]),
                bien("No, that's everything. Thank you.", "No, eso es todo. Gracias.", ["Get well soon!", "¡Que se mejore!"]),
                raro("I must to go to the doctor?", "¿Debo de ir al médico?", "Se entiende. Más natural: «Do I have to see a doctor?»."),
            ] },
        ],
    },
    {
        id: "perdido", titulo: "Perdiste algo", icono: "maleta",
        meta: "Contar qué perdiste, dónde lo dejaste y cómo es.",
        quien: "Noah, objetos perdidos", tono: 0.9,
        frases: [
            di("I lost my backpack.", "Perdí mi mochila.", "pasado"),
            oye("Where did you see it last?", "¿Dónde la vio por última vez?", "pasado"),
            di("I left it on the bus.", "La dejé en el bus.", "pasado"),
            oye("What does it look like?", "¿Cómo es?", "presente"),
            di("It's black, with a red zipper.", "Es negra, con un cierre rojo.", "ser"),
            di("My passport was inside.", "Mi pasaporte estaba adentro.", "pasado"),
            oye("We'll call you if we find it.", "Le llamaremos si la encontramos.", "futuro"),
        ],
        molde: {
            en: "I left my ___ on the bus.", es: "Dejé mi ___ en el bus.",
            piezas: [["backpack", "mochila"], ["phone", "teléfono"], ["jacket", "chaqueta"], ["wallet", "billetera"], ["umbrella", "paraguas"]],
        },
        charla: [
            { en: "Hi, this is Lost and Found. What happened?", es: "Hola, aquí es objetos perdidos. ¿Qué pasó?", opciones: [
                bien("Hi. I lost my backpack.", "Hola. Perdí mi mochila.", ["Oh no. Don't worry, let's find it.", "Ay, no. No se preocupe, vamos a encontrarla."]),
                raro("I lose my backpack.", "Pierdo mi mochila.", "Se entiende. Como ya pasó: «I lost my backpack»."),
                mal("I'm looking for a gift.", "Estoy buscando un regalo.", "Esto no es una tienda: cuéntale qué perdiste."),
            ] },
            { en: "Where did you see it last?", es: "¿Dónde la vio por última vez?", opciones: [
                bien("I left it on the bus.", "La dejé en el bus.", ["On the bus. I see.", "En el bus. Ya veo."]),
                bien("I had it at the station this morning.", "La tenía en la estación esta mañana.", ["This morning. OK.", "Esta mañana. Bien."]),
                mal("Yes, I did.", "Sí, lo hice.", "«Where» pide un lugar, no un sí o un no."),
            ] },
            { en: "What does it look like?", es: "¿Cómo es?", opciones: [
                bien("It's black, with a red zipper.", "Es negra, con un cierre rojo."),
                bien("It's small and blue, and quite old.", "Es pequeña y azul, y bastante vieja."),
                mal("I like it very much.", "Me gusta mucho.", "«Look like» pregunta cómo se ve: color, tamaño, forma."),
            ] },
            { en: "Was there anything important inside?", es: "¿Había algo importante adentro?", opciones: [
                bien("Yes, my passport was inside.", "Sí, mi pasaporte estaba adentro.", ["OK. Let me look right now.", "Bien. Déjeme buscar ahora mismo."]),
                bien("No, just some clothes.", "No, solo algo de ropa.", ["That's a relief. Let me look.", "Qué alivio. Déjeme buscar."]),
                mal("Yes, I'm important.", "Sí, soy importante.", "Pregunta qué había dentro de la mochila."),
            ] },
            { en: "I found one. Is this your backpack?", es: "Encontré una. ¿Esta es su mochila?", opciones: [
                bien("Yes, it is! Thank you so much!", "¡Sí, es esa! ¡Muchísimas gracias!", ["You're welcome. Take care of it!", "Con gusto. ¡Cuídela!"]),
                bien("No, it isn't. Mine is bigger.", "No, no es. La mía es más grande.", ["OK. We'll call you if we find it.", "Bien. Le llamaremos si la encontramos."]),
                raro("Yes, is mine!", "¡Sí, es mía!", "Se entiende. En inglés no se quita el «it»: «Yes, it's mine!»."),
            ] },
        ],
    },
    {
        id: "conocer", titulo: "Conocer gente", icono: "personas",
        meta: "Charlar con alguien del hostal y hacer un plan.",
        quien: "Maya, viajera", tono: 1.25,
        frases: [
            oye("What do you do?", "¿A qué te dedicas?", "presente"),
            di("I'm a student.", "Soy estudiante.", "ser"),
            oye("Have you ever been to Canada before?", "¿Habías estado antes en Canadá?", "experiencias"),
            di("No, I've never been here before.", "No, nunca había estado aquí.", "experiencias"),
            di("I've already visited New York.", "Ya visité Nueva York.", "experiencias"),
            oye("Have you tried the local food?", "¿Has probado la comida local?", "experiencias"),
            di("Do you want to get something to eat?", "¿Quieres ir a comer algo?", "presente"),
            oye("What did you do today?", "¿Qué hiciste hoy?", "pasado"),
        ],
        molde: {
            en: "Have you ever ___?", es: "¿Alguna vez has ___?",
            piezas: [["been to London", "ido a Londres"], ["tried sushi", "probado el sushi"], ["seen snow", "visto la nieve"], ["missed a flight", "perdido un vuelo"], ["slept in an airport", "dormido en un aeropuerto"]],
        },
        charla: [
            { en: "Hi! I'm Maya. Are you staying here too?", es: "¡Hola! Soy Maya. ¿También te estás quedando aquí?", opciones: [
                bien("Yes, I am. I'm {nombre}. Nice to meet you!", "Sí. Soy {nombre}. ¡Mucho gusto!", ["Nice to meet you too!", "¡Igualmente!"]),
                raro("Yes. My name {nombre}.", "Sí. Mi nombre {nombre}.", "Se entiende. Más natural: «I'm {nombre}» o «My name is {nombre}»."),
                mal("No, I'm going to stand up.", "No, me voy a poner de pie.", "«Are you staying here?» pregunta si te alojas en el hostal."),
            ] },
            { en: "So, what do you do?", es: "Y bueno, ¿a qué te dedicas?", opciones: [
                bien("I'm a student. And you?", "Soy estudiante. ¿Y tú?", ["I'm a nurse, but I'm on vacation!", "Soy enfermera, ¡pero estoy de vacaciones!"]),
                bien("I'm looking for a job at the moment.", "En este momento estoy buscando trabajo.", ["Good luck! I'm sure you'll find something.", "¡Suerte! Seguro encuentras algo."]),
                mal("I'm talking to you.", "Estoy hablando contigo.", "«What do you do?» pregunta por tu trabajo o tus estudios."),
            ] },
            { en: "Have you ever been to Canada before?", es: "¿Habías estado antes en Canadá?", opciones: [
                bien("No, I've never been here before.", "No, nunca había estado aquí.", ["Then you have to see the lake!", "¡Entonces tienes que ver el lago!"]),
                raro("No, I never was here.", "No, nunca estuve aquí.", "Se entiende. Para experiencias de tu vida: «I've never been here»."),
                mal("Yes, I'm from {pais}.", "Sí, soy de {pais}.", "Pregunta si ya habías venido a Canadá."),
            ] },
            { en: "What did you do today?", es: "¿Qué hiciste hoy?", opciones: [
                bien("I walked around the city. It was beautiful.", "Caminé por la ciudad. Fue hermoso.", ["I love walking here too.", "A mí también me encanta caminar por aquí."]),
                bien("Not much. I slept all morning!", "No mucho. ¡Dormí toda la mañana!", ["Ha! You're on vacation, why not?", "¡Ja! Estás de vacaciones, ¿por qué no?"]),
                raro("I go to the museum.", "Voy al museo.", "Se entiende. Como ya pasó: «I went to the museum»."),
            ] },
            { en: "I'm hungry. Do you want to get something to eat?", es: "Tengo hambre. ¿Quieres ir a comer algo?", opciones: [
                bien("Sure! Have you tried the place on the corner?", "¡Claro! ¿Has probado el lugar de la esquina?", ["Not yet. Let's go!", "Todavía no. ¡Vamos!"]),
                bien("Maybe later. I need to rest a little.", "Tal vez más tarde. Necesito descansar un poco.", ["No problem. See you tomorrow!", "No hay problema. ¡Nos vemos mañana!"]),
                mal("Yes, I'm a restaurant.", "Sí, soy un restaurante.", "Te está invitando a comer: «Sure!» o «Maybe later»."),
            ] },
        ],
    },
    {
        id: "vuelta", titulo: "El vuelo de regreso", icono: "avion",
        meta: "Entregar la maleta, entender un retraso y contar cómo te fue.",
        quien: "Claire, de la aerolínea", tono: 1.1,
        frases: [
            oye("Are you checking any bags?", "¿Va a registrar equipaje?", "ahora"),
            di("I'd like a window seat, please.", "Quisiera un asiento en la ventana, por favor.", "pedir"),
            oye("Your flight is delayed.", "Su vuelo está retrasado.", "ser"),
            oye("You have to be at the gate by six.", "Tiene que estar en la puerta a más tardar a las seis.", "deber"),
            di("Will I miss my connection?", "¿Voy a perder mi conexión?", "futuro"),
            di("I had a great time.", "La pasé muy bien.", "pasado"),
            di("I'll come back soon.", "Volveré pronto.", "futuro"),
        ],
        molde: {
            en: "Do I have to ___?", es: "¿Tengo que ___?",
            piezas: [["check this bag", "registrar esta maleta"], ["take off my shoes", "quitarme los zapatos"], ["print my boarding pass", "imprimir mi pase de abordar"], ["wait here", "esperar aquí"], ["pay extra", "pagar más"]],
        },
        charla: [
            { en: "Good morning. Are you checking any bags?", es: "Buenos días. ¿Va a registrar equipaje?", opciones: [
                bien("Yes, just this one.", "Sí, solo esta.", ["Put it here, please.", "Póngala aquí, por favor."]),
                bien("No, I only have a backpack.", "No, solo tengo una mochila.", ["Great, that's easy.", "Perfecto, qué fácil."]),
                mal("Yes, I checked my email.", "Sí, revisé mi correo.", "Aquí «check a bag» es entregar la maleta para la bodega."),
            ] },
            { en: "Window or aisle?", es: "¿Ventana o pasillo?", opciones: [
                bien("I'd like a window seat, please.", "Quisiera un asiento en la ventana, por favor."),
                bien("Aisle, please.", "Pasillo, por favor."),
                mal("Yes, please open it.", "Sí, ábrala por favor.", "Pregunta qué asiento prefieres: ventana o pasillo («aisle»)."),
            ] },
            { en: "I'm sorry, but your flight is delayed. It leaves at seven now.", es: "Lo siento, pero su vuelo está retrasado. Ahora sale a las siete.", opciones: [
                bien("Oh no. Will I miss my connection?", "Ay, no. ¿Voy a perder mi conexión?", ["No, don't worry. You'll have enough time.", "No, no se preocupe. Tendrá tiempo suficiente."]),
                bien("OK. What time do I have to be at the gate?", "Bien. ¿A qué hora tengo que estar en la puerta?", ["You have to be there by six.", "Tiene que estar allí a más tardar a las seis."]),
                mal("Great, thank you!", "¡Genial, gracias!", "«Delayed» es retrasado: no es una buena noticia."),
            ] },
            { en: "So, how was your trip?", es: "¿Y qué tal su viaje?", opciones: [
                bien("I had a great time. I met a lot of people.", "La pasé muy bien. Conocí a mucha gente.", ["That's the best part of traveling.", "Esa es la mejor parte de viajar."]),
                raro("I pass it very good.", "Lo paso muy bien.", "Se entiende a medias. «Pasarla bien» se dice «I had a great time»."),
                mal("By taxi.", "En taxi.", "«How was your trip?» pregunta qué tal estuvo, no en qué viniste."),
            ] },
            { en: "Here's your boarding pass. We hope to see you again!", es: "Aquí está su pase de abordar. ¡Esperamos que vuelva!", opciones: [
                bien("Thank you! I'll come back soon.", "¡Gracias! Volveré pronto.", ["Have a safe flight home!", "¡Que tenga un buen vuelo a casa!"]),
                bien("Thanks for everything. Goodbye!", "Gracias por todo. ¡Adiós!", ["Goodbye! Safe travels!", "¡Adiós! ¡Buen viaje!"]),
                raro("Thank you. I come back soon.", "Gracias. Vuelvo pronto.", "Se entiende. Para una promesa: «I'll come back soon»."),
            ] },
        ],
    },
    ],
},
];

// ---------- Índices para buscar rápido ----------
export const ESCENAS = CIUDADES.flatMap((c) => c.escenas.map((e) => Object.assign(e, { ciudad: c })));
for (const e of ESCENAS) {
    e.frases = e.frases.map((f, i) => ({
        ...f, id: `${e.id}-${i}`, acento: e.ciudad.acento, tono: f.de === "ellos" ? e.tono : 1,
    }));
}
export const FRASES = ESCENAS.flatMap((e) => e.frases);
export const escena = (id) => ESCENAS.find((e) => e.id === id);
