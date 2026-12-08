"""Agrega contenido unico por modelo a cada ficha de producto.
Google indexa paginas con contenido distinto. Hoy todas las fichas
comparten la misma plantilla; esto le da a cada una texto propio.
"""

# Textos por modelo: descripcion, ideal para, destacado, comparativa
DESCRIPCIONES = {
    # ---------- iPhone ----------
    "iPhone 11": {
        "desc": "El iPhone 11 sigue siendo uno de los equipos mas confiables que existen. "
                "Tiene pantalla Liquid Retina de 6.1 pulgadas, doble camara de 12MP con modo noche "
                "y el chip A13 Bionic que todavia corre todas las apps sin problema.",
        "ideal": "Para quien necesita un iPhone funcional sin gastar mucho: primer celular, "
                 "equipo de trabajo o respaldo.",
        "destacado": "Bateria que aguanta el dia completo y camara que sorprende para su precio.",
        "compara": "Comparado con el iPhone 12, pierde la pantalla OLED y el 5G, pero cuesta "
                   "menos y hace lo mismo para el uso diario.",
    },
    "iPhone 11 Pro Max": {
        "desc": "El iPhone 11 Pro Max fue el primer iPhone con triple camara. Su pantalla OLED "
                "Super Retina XDR de 6.5 pulgadas sigue viendose mejor que la de muchos equipos "
                "actuales, y su bateria es una de las mas duraderas que Apple ha hecho.",
        "ideal": "Para quien quiere una pantalla grande y buena camara gastando poco. "
                 "Excelente para ver contenido y tomar fotos.",
        "destacado": "Triple camara con teleobjetivo, pantalla OLED grande y bateria de larga duracion.",
        "compara": "Frente al iPhone 12 Pro Max cuesta mucho menos y mantiene la experiencia "
                   "premium de la linea Pro.",
    },
    "iPhone 12": {
        "desc": "El iPhone 12 trajo dos cambios grandes: pantalla OLED en toda la linea y 5G. "
                "Su diseno de bordes rectos sigue siendo el mismo que Apple usa hoy, y el chip "
                "A14 Bionic le da varios anos mas de actualizaciones.",
        "ideal": "Para quien quiere un iPhone moderno, con 5G y buena pantalla, sin pagar "
                 "precio de gama alta.",
        "destacado": "Primer iPhone estandar con pantalla OLED y 5G.",
        "compara": "Comparado con el iPhone 13, el 13 tiene mejor bateria y camara, pero el 12 "
                   "cuesta menos y comparte el mismo diseno.",
    },
    "iPhone 12 Pro Max": {
        "desc": "El iPhone 12 Pro Max tiene la pantalla mas grande de su generacion, "
                "estabilizacion optica de sensor en la camara y grabacion en Dolby Vision. "
                "Es un equipo pensado para fotografia y video.",
        "ideal": "Para quien toma fotos y videos con frecuencia y quiere pantalla grande.",
        "destacado": "Estabilizacion de sensor y grabacion Dolby Vision, funciones que hoy "
                     "siguen siendo de gama alta.",
        "compara": "Frente al iPhone 13 Pro Max cuesta menos a cambio de una generacion de chip.",
    },
    "iPhone 13": {
        "desc": "El iPhone 13 es el punto dulce de la linea. Mejora la bateria del 12 de forma "
                "notable, trae modo cine en video y el chip A15 Bionic que sigue siendo rapido "
                "en 2026.",
        "ideal": "Para la mayoria de personas. Es el mejor equilibrio entre precio, "
                 "rendimiento y anos de vida util.",
        "destacado": "La mejor bateria de su generacion y camara con modo cine.",
        "compara": "Frente al iPhone 12 gana bateria, camara y un ano mas de actualizaciones. "
                   "Frente al 14, la diferencia es minima y el precio es menor.",
    },
    "iPhone 13 Pro": {
        "desc": "El iPhone 13 Pro trae pantalla ProMotion de 120Hz, triple camara con "
                "teleobjetivo 3x y modo macro. Es el primer iPhone con pantalla de 120Hz, "
                "algo que se siente al primer toque.",
        "ideal": "Para quien quiere lo mejor en camara y pantalla sin ir al modelo mas caro.",
        "destacado": "Pantalla de 120Hz y triple camara, funciones reservadas a la linea Pro.",
        "compara": "Frente al iPhone 14 Pro cuesta bastante menos y mantiene el teleobjetivo "
                   "y la pantalla de 120Hz.",
    },
    "iPhone 13 Pro Max": {
        "desc": "El iPhone 13 Pro Max combina la pantalla grande de 6.7 pulgadas con ProMotion "
                "de 120Hz y la mejor bateria que Apple habia puesto en un iPhone hasta esa fecha. "
                "Es un equipo para uso intensivo.",
        "ideal": "Para quien usa el celular todo el dia, mucho video y quiere bateria de sobra.",
        "destacado": "Bateria excepcional con pantalla ProMotion de 120Hz.",
        "compara": "Frente al iPhone 14 Pro Max ahorras bastante y la diferencia practica es "
                   "menor de lo que sugiere el precio.",
    },
    "iPhone 14": {
        "desc": "El iPhone 14 agrega deteccion de choques y conexion satelital de emergencia, "
                "dos funciones de seguridad que pueden salvar vidas. Mantiene el chip A15 del 13 "
                "pero con mejor gestion de temperatura y bateria.",
        "ideal": "Para quien quiere un iPhone reciente con funciones de seguridad y buena "
                 "duracion de bateria.",
        "destacado": "Deteccion de choques y SOS satelital, funciones de seguridad reales.",
        "compara": "Frente al iPhone 13 la diferencia principal son las funciones de seguridad. "
                   "Frente al 15, el 15 tiene isla dinamica y camara de 48MP.",
    },
    "iPhone 14 Plus": {
        "desc": "El iPhone 14 Plus ofrece la pantalla grande de 6.7 pulgadas con una bateria "
                "que dura facilmente dia y medio. Es la opcion para quien quiere pantalla grande "
                "sin pagar el precio del Pro Max.",
        "ideal": "Para quien ve mucho contenido, lee o trabaja desde el celular y quiere "
                 "bateria de sobra.",
        "destacado": "Pantalla grande con la mejor relacion bateria-precio de la linea.",
        "compara": "Frente al iPhone 14 Pro Max cuesta mucho menos; pierdes ProMotion y "
                   "teleobjetivo, pero ganas autonomia.",
    },
    "iPhone 14 Pro": {
        "desc": "El iPhone 14 Pro introdujo la isla dinamica y la camara principal de 48MP. "
                "Su pantalla ProMotion de 120Hz llega a 2000 nits de brillo, algo que se nota "
                "mucho bajo el sol.",
        "ideal": "Para quien quiere camara profesional y la mejor pantalla, sin ir al Pro Max.",
        "destacado": "Camara de 48MP con teleobjetivo e isla dinamica.",
        "compara": "Frente al iPhone 15 Pro ahorras bastante; el 15 Pro tiene chip mas nuevo "
                   "y USB-C, pero la camara es practicamente la misma.",
    },
    "iPhone 14 Pro Max": {
        "desc": "El iPhone 14 Pro Max es el tope de su generacion: pantalla de 6.7 pulgadas "
                "ProMotion, camara de 48MP con teleobjetivo 3x y la mejor bateria de la linea Pro. "
                "Un equipo que todavia compite con los de hoy.",
        "ideal": "Para quien quiere lo mejor en camara, pantalla y bateria sin pagar el "
                 "modelo mas reciente.",
        "destacado": "Tope de gama completo: 48MP, 120Hz y bateria sobresaliente.",
        "compara": "Frente al iPhone 15 Pro Max la diferencia es menor de lo que sugiere el "
                   "precio; el salto grande fue en el 16 Pro Max.",
    },
    "iPhone 15": {
        "desc": "El iPhone 15 trae camara principal de 48MP con recorte 2x de calidad optica, "
                "isla dinamica y USB-C. Es el primer iPhone estandar que hereda funciones que "
                "antes eran exclusivas de la linea Pro.",
        "ideal": "Para quien quiere un iPhone actual, con buena camara y USB-C, sin gastar "
                 "en el Pro.",
        "destacado": "Camara de 48MP, isla dinamica y USB-C.",
        "compara": "Frente al iPhone 15 Pro pierdes teleobjetivo y pantalla de 120Hz, "
                   "pero ahorras bastante y la camara principal es la misma.",
    },
    "iPhone 15 Plus": {
        "desc": "El iPhone 15 Plus combina la camara de 48MP del 15 con una pantalla de "
                "6.7 pulgadas y una bateria que destaca como una de las mejores de la linea "
                "estandar. Usa USB-C y tiene isla dinamica.",
        "ideal": "Para quien quiere pantalla grande, buena camara y bateria de sobra.",
        "destacado": "La mejor autonomia de la linea estandar con pantalla grande.",
        "compara": "Frente al iPhone 15 Pro Max cuesta mucho menos; pierdes ProMotion y "
                   "teleobjetivo, pero mantienes la camara de 48MP.",
    },
    "iPhone 15 Pro": {
        "desc": "El iPhone 15 Pro es el primer iPhone con cuerpo de titanio y chip A17 Pro. "
                "Su boton de accion reemplaza el switch de silencio, y la camara permite grabar "
                "video espacial.",
        "ideal": "Para quien quiere un Pro compacto con lo ultimo en materiales y chip.",
        "destacado": "Titanio, chip A17 Pro y boton de accion.",
        "compara": "Frente al iPhone 15 Pro Max pierdes el teleobjetivo de 5x y algo de bateria, "
                   "pero es mas comodo de manejar y cuesta menos.",
    },
    "iPhone 15 Pro Max": {
        "desc": "El iPhone 15 Pro Max es el primer iPhone con teleobjetivo de 5x (120mm), "
                "cuerpo de titanio y chip A17 Pro. Su camara es una de las mejores que ha hecho "
                "Apple, con zoom optico real que se nota.",
        "ideal": "Para quien fotografia o graba video con frecuencia y quiere el mejor zoom "
                 "en un iPhone.",
        "destacado": "Teleobjetivo de 5x, titanio y la mejor camara de su generacion.",
        "compara": "Frente al iPhone 16 Pro Max la camara es muy similar; la diferencia esta "
                   "en el chip y mejoras menores de video.",
    },
    "iPhone 16": {
        "desc": "El iPhone 16 incorpora el boton de control de camara, chip A18 y soporte "
                "completo para Apple Intelligence. Su diseno cambia las camaras a formato "
                "vertical para grabar video espacial.",
        "ideal": "Para quien quiere un iPhone reciente con inteligencia artificial de Apple "
                 "y camara mejorada.",
        "destacado": "Apple Intelligence y boton de control de camara.",
        "compara": "Frente al iPhone 17 la diferencia grande es la pantalla de 120Hz del 17. "
                   "Si eso no te importa, el 16 cuesta menos y hace lo mismo.",
    },
    "iPhone 16 Plus": {
        "desc": "El iPhone 16 Plus ofrece la pantalla grande de 6.7 pulgadas con el chip A18, "
                "boton de control de camara y Apple Intelligence. Es la opcion de pantalla grande "
                "con la bateria mas duradera de la generacion 16.",
        "ideal": "Para quien quiere pantalla grande y Apple Intelligence con buena autonomia.",
        "destacado": "Pantalla grande, Apple Intelligence y la mejor bateria de su generacion.",
        "compara": "Frente al iPhone 16 Pro Max cuesta bastante menos; pierdes teleobjetivo "
                   "y ProMotion.",
    },
    "iPhone 16 Pro": {
        "desc": "El iPhone 16 Pro crece a 6.3 pulgadas, trae chip A18 Pro, camara ultra gran "
                "angular de 48MP y grabacion de video en 4K a 120fps. Es un equipo de creacion "
                "de contenido.",
        "ideal": "Para quien graba video profesional o quiere la mejor camara en formato compacto.",
        "destacado": "Video 4K a 120fps y ultra gran angular de 48MP.",
        "compara": "Frente al iPhone 17 Pro la diferencia esta en el chip; en camara y pantalla "
                   "son muy parecidos, y el 16 Pro cuesta menos.",
    },
    "iPhone 16 Pro Max": {
        "desc": "El iPhone 16 Pro Max es el iPhone mas grande y completo de su generacion: "
                "6.9 pulgadas, chip A18 Pro, teleobjetivo de 5x y grabacion 4K a 120fps. "
                "La mejor bateria que Apple habia puesto en un iPhone hasta entonces.",
        "ideal": "Para quien quiere el tope de gama sin pagar el modelo mas reciente.",
        "destacado": "Pantalla de 6.9 pulgadas y la mejor bateria de su generacion.",
        "compara": "Frente al iPhone 17 Pro Max ahorras bastante; el salto grande esta en el "
                   "chip y mejoras de camara que se notan poco en el uso diario.",
    },
    "iPhone 17": {
        "desc": "El iPhone 17 trae pantalla ProMotion de 120Hz, algo que antes era exclusivo "
                "de la linea Pro. Con chip A19 y camara frontal de 18MP, es el salto mas grande "
                "que ha dado la linea estandar en anos.",
        "ideal": "Para quien quiere un iPhone nuevo con pantalla fluida de 120Hz sin pagar "
                 "precio Pro.",
        "destacado": "Pantalla de 120Hz en la linea estandar por primera vez.",
        "compara": "Frente al iPhone 16 la diferencia de la pantalla se siente al instante. "
                   "Frente al 17 Pro, pierdes teleobjetivo pero ahorras bastante.",
    },
    "iPhone 17 Air": {
        "desc": "El iPhone 17 Air es el iPhone mas delgado que Apple ha fabricado. Mantiene "
                "pantalla de 120Hz y chip A19, con un diseno que sacrifica algo de bateria "
                "por un cuerpo que casi no se siente en el bolsillo.",
        "ideal": "Para quien prioriza el diseno y el peso ligero sobre la maxima autonomia.",
        "destacado": "El iPhone mas delgado de la historia, con pantalla de 120Hz.",
        "compara": "Frente al iPhone 17 estandar ganas diseno y pierdes algo de bateria. "
                   "Es una eleccion de estilo.",
    },
    "iPhone 17 Pro": {
        "desc": "El iPhone 17 Pro tiene chip A19 Pro, triple camara con teleobjetivo y "
                "pantalla ProMotion de 120Hz. Su sistema de camaras incluye mejoras de "
                "procesamiento que se notan en condiciones de poca luz.",
        "ideal": "Para quien quiere lo mejor en fotografia y rendimiento en tamano compacto.",
        "destacado": "Chip A19 Pro y triple camara con mejoras en baja luz.",
        "compara": "Frente al iPhone 16 Pro la diferencia principal es el chip. En camara y "
                   "pantalla el salto es menor.",
    },
    "iPhone 17 Pro Max": {
        "desc": "El iPhone 17 Pro Max es el tope de gama: pantalla grande ProMotion, chip "
                "A19 Pro, triple camara con teleobjetivo y la mejor bateria de la linea. "
                "Un equipo para quien no quiere compromisos.",
        "ideal": "Para quien quiere lo mejor en todo: camara, pantalla, bateria y rendimiento.",
        "destacado": "Lo mejor de Apple en un solo equipo.",
        "compara": "Disponible tanto nuevo como semi nuevo. El semi nuevo cuesta menos y "
                   "ofrece practicamente la misma experiencia con garantia por escrito.",
    },
    "iPhone 18 Pro": {
        "desc": "El iPhone 18 Pro es la generacion mas reciente de la linea Pro. Chip A20 Pro, "
                "sistema de camaras mejorado y pantalla ProMotion con mejor brillo. Representa "
                "el estado del arte de Apple hoy.",
        "ideal": "Para quien quiere el Pro mas actual en formato compacto.",
        "destacado": "La generacion mas nueva de la linea Pro.",
        "compara": "Frente al iPhone 17 Pro el salto esta en chip y mejoras de camara. "
                   "Frente al 18 Pro Max, ganas comodidad y ahorras.",
    },
    "iPhone 18 Pro Max": {
        "desc": "El iPhone 18 Pro Max es el iPhone mas avanzado de la linea. Pantalla grande "
                "ProMotion, chip A20 Pro, sistema de camaras de nueva generacion y la mejor "
                "bateria que Apple ha puesto en un telefono.",
        "ideal": "Para quien quiere el mejor iPhone sin importar el precio.",
        "destacado": "El iPhone mas completo disponible en 2026.",
        "compara": "Frente al iPhone 17 Pro Max el salto es de generacion completa: chip, "
                   "camara y eficiencia energetica.",
    },
    "iPhone Duo": {
        "desc": "El iPhone Duo es el primer iPhone plegable de Apple. Se abre como un libro "
                "para ofrecer una pantalla interna amplia, manteniendo la experiencia de iOS "
                "en formato bolsillo cuando esta cerrado.",
        "ideal": "Para quien quiere la novedad del plegable con el ecosistema de Apple.",
        "destacado": "El primer iPhone plegable de la historia.",
        "compara": "No tiene comparable directo: es el unico iPhone plegable que existe.",
    },
    # ---------- Apple ----------
    "iPad": {
        "desc": "El iPad es la tablet de Apple, con pantalla Retina, chip potente y acceso a "
                "todas las apps de la App Store. Sirve para estudio, trabajo, dibujo y "
                "entretenimiento.",
        "ideal": "Para quien quiere una tablet confiable para estudiar, leer o ver contenido.",
        "destacado": "El ecosistema de apps de iPadOS, el mejor en tablets.",
        "compara": "Frente al iPad Air pierdes algo de rendimiento, pero el precio es mucho menor.",
    },
    "MacBook Neo": {
        "desc": "El MacBook Neo es la laptop de entrada de Apple, con chip de la serie M, "
                "pantalla Retina y la bateria que caracteriza a los Mac. Silenciosa, rapida "
                "para el dia a dia y sin ventilador.",
        "ideal": "Para estudiantes y trabajo de oficina que necesitan portabilidad y bateria.",
        "destacado": "Bateria de larga duracion y cero ruido: sin ventilador.",
        "compara": "Frente al MacBook Air M5 el Neo es mas economico; el Air tiene mejor "
                   "pantalla y mas potencia para tareas pesadas.",
    },
    "MacBook Air M5": {
        "desc": "El MacBook Air M5 combina el chip M5 con un diseno delgado y sin ventilador. "
                "Es la laptop mas equilibrada de Apple: potente, silenciosa y con bateria que "
                "aguanta la jornada completa.",
        "ideal": "Para profesionales que necesitan potencia real en un equipo ligero.",
        "destacado": "Chip M5 sin ventilador, silencio total.",
        "compara": "Frente al MacBook Pro la Air pierde rendimiento sostenido en tareas muy "
                   "pesadas, pero gana portabilidad y precio.",
    },
    "Apple Watch": {
        "desc": "El Apple Watch es el reloj inteligente de Apple, con monitor de ritmo cardiaco, "
                "ECG, oxigeno en sangre y deteccion de caidas. Se integra con el iPhone para "
                "notificaciones y ejercicio.",
        "ideal": "Para quien quiere monitorear su salud y actividad desde la muneca.",
        "destacado": "Funciones de salud como ECG y deteccion de caidas.",
        "compara": "Frente al Apple Watch Ultra el modelo estandar es mas liviano y economico, "
                   "con las mismas funciones de salud principales.",
    },
    "Apple Watch Ultra": {
        "desc": "El Apple Watch Ultra esta hecho para deportes extremos y condiciones duras. "
                "Caja de titanio, pantalla mas brillante, bateria extendida y GPS de doble "
                "frecuencia.",
        "ideal": "Para deportistas, buceo, montana o quien quiere la maxima resistencia.",
        "destacado": "Titanio, GPS de doble frecuencia y bateria extendida.",
        "compara": "Frente al Apple Watch estandar gana resistencia y autonomia, a cambio de "
                   "tamano y precio.",
    },
    "AirPods 4": {
        "desc": "Los AirPods 4 traen cancelacion activa de ruido sin almohadillas de silicona. "
                "Se integran al instante con el iPhone y ofrecen audio espacial personalizado.",
        "ideal": "Para quien quiere cancelacion de ruido sin la sensacion de tapon en el oido.",
        "destacado": "Cancelacion activa sin almohadillas.",
        "compara": "Frente a los AirPods Pro pierdes el ajuste sellado, pero ganas comodidad "
                   "para uso prolongado.",
    },
    "AirPods Max": {
        "desc": "Los AirPods Max son los audifonos over-ear de Apple, con audio de alta "
                "fidelidad, cancelacion activa de ruido de primer nivel y construccion premium "
                "en aluminio y malla acustica.",
        "ideal": "Para quien quiere la mejor calidad de audio de Apple en audifonos de diadema.",
        "destacado": "Audio de alta fidelidad con cancelacion de ruido superior.",
        "compara": "Frente a los AirPods Pro ganas escena sonora y comodidad de diadema; "
                   "pierdes portabilidad.",
    },
    "Cubo 20W": {
        "desc": "El cubo de carga de 20W es el cargador oficial de Apple para iPhone. Carga "
                "rapido y es compacto para llevar en el bolsillo o la mochila.",
        "ideal": "Para quien necesita un cargador original, rapido y confiable.",
        "destacado": "Carga rapida oficial de Apple, tamano compacto.",
        "compara": "Frente al cubo de 40W carga mas lento, pero es mas pequeno y economico.",
    },
    "Cubo 40W": {
        "desc": "El cubo de carga de 40W permite cargar dos dispositivos Apple al mismo tiempo "
                "con la potencia suficiente para un iPhone o un iPad. Es el cargador de doble "
                "puerto oficial de Apple.",
        "ideal": "Para quien carga varios dispositivos o quiere la maxima velocidad en iPhone.",
        "destacado": "Doble puerto con carga rapida simultanea.",
        "compara": "Frente al cubo de 20W duplica la potencia y permite cargar dos equipos.",
    },
}


def obtener_texto(modelo, capacidad, precio_fmt, condicion):
    """Devuelve el bloque HTML con el contenido unico del modelo."""
    # Buscar la clave MAS ESPECIFICA (la mas larga que coincida al inicio)
    clave = None
    mejor = 0
    for k in DESCRIPCIONES:
        if modelo.startswith(k) and len(k) > mejor:
            clave = k
            mejor = len(k)

    if clave:
        d = DESCRIPCIONES[clave]
    else:
        d = {
            "desc": f"El {modelo} esta disponible en Juls Mobile, Barranquilla, "
                    f"con garantia por escrito y envio a todo el pais.",
            "ideal": "Consultanos por WhatsApp para saber si es el equipo indicado para ti.",
            "destacado": "Garantia por escrito y revision completa antes de la entrega.",
            "compara": "Compara con otros modelos del catalogo y escribenos si tienes dudas.",
        }

    gar = ("1 ano de garantia con Apple y respaldo de Juls Mobile"
           if condicion == "nuevo"
           else "4 meses de garantia por defectos de fabrica y garantia de por vida por legalidad del IMEI")

    return f'''
<div class="bloque-info">
  <h2>Sobre el {modelo} {capacidad}</h2>
  <p>{d["desc"]}</p>

  <h3>Para quien es ideal</h3>
  <p>{d["ideal"]}</p>

  <h3>Que lo hace destacar</h3>
  <p>{d["destacado"]}</p>

  <h3>Como se compara</h3>
  <p>{d["compara"]}</p>

  <h3>Garantia y entrega</h3>
  <ul>
    <li>Precio: <strong>{precio_fmt}</strong></li>
    <li>Condicion: {condicion} revisado</li>
    <li>Garantia: {gar}</li>
    <li>Entrega: en tienda en Calle 93 #49C-274, El Poblado, o envio a todo Colombia</li>
    <li>Pagos: efectivo, transferencia y datafono</li>
  </ul>

  <h3>Por que comprar en Juls Mobile</h3>
  <p>Somos una tienda fisica en Barranquilla, no un vendedor de redes sociales. Cada equipo
  se revisa antes de entregarse y la garantia es por escrito. Puedes venir al local a verlo
  y probarlo antes de decidir.</p>
</div>
'''
