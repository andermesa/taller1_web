/* =========================================================
   TO-DO LIST
   =========================================================

   En este archivo está toda la lógica de la aplicación.

   La idea principal es que "tareas" sea la única fuente de verdad.
   Es decir, no usamos el HTML para saber qué tareas existen.

   Cuando algo cambia:
   1. modificamos el array de tareas,
   2. guardamos el estado,
   3. volvemos a dibujar la interfaz.
*/


/* =========================================================
   REFERENCIAS A LOS ELEMENTOS DEL HTML
   ========================================================= */

const formulario = document.querySelector("#formulario-tarea");
const entradaTarea = document.querySelector("#entrada-tarea");
const listaTareas = document.querySelector("#lista-tareas");

const mensajeError = document.querySelector("#mensaje-error");
const mensajeVacio = document.querySelector("#mensaje-vacio");

const contador = document.querySelector("#contador");
const barraProgreso = document.querySelector("#barra-progreso-interna");

const totalTareas = document.querySelector("#total-tareas");
const totalCompletadas = document.querySelector("#total-completadas");
const totalPendientes = document.querySelector("#total-pendientes");

const botonBorrarCompletadas = document.querySelector(
    "#boton-borrar-completadas"
);

const botonesFiltro = document.querySelectorAll(".boton-filtro");


/* =========================================================
   ESTADO DE LA APLICACIÓN
   ========================================================= */

/*
    Aquí guardamos todas las tareas.

    Cada tarea tiene:
    - id: identificador único
    - texto: contenido de la tarea
    - completada: indica si está terminada
    - fecha: fecha en la que fue creada
*/

let tareas = [];


/*
    Este valor nos dice qué filtro está seleccionado.

    Puede ser:
    - todas
    - pendientes
    - completadas
*/

let filtroActual = "todas";


/*
    Nombre que utilizaremos para guardar las tareas
    en el localStorage.
*/

const CLAVE_STORAGE = "anderson_todo_list";


/* =========================================================
   CARGAR TAREAS
   ========================================================= */

/*
    Cuando abrimos la página intentamos recuperar
    las tareas que habían sido guardadas anteriormente.

    Usamos try/catch porque localStorage puede generar
    errores y no queremos que la aplicación se rompa.
*/

const cargarTareas = () => {

    try {

        const tareasGuardadas = localStorage.getItem(CLAVE_STORAGE);

        if (tareasGuardadas) {

            tareas = JSON.parse(tareasGuardadas);

        }

    } catch (error) {

        console.error("No se pudieron cargar las tareas:", error);

        tareas = [];

    }
};


/* =========================================================
   GUARDAR TAREAS
   ========================================================= */

/*
    localStorage solamente puede guardar texto.

    Por eso usamos JSON.stringify() para convertir
    nuestro array de objetos en un string.
*/

const guardarTareas = () => {

    try {

        localStorage.setItem(
            CLAVE_STORAGE,
            JSON.stringify(tareas)
        );

    } catch (error) {

        console.error("No se pudieron guardar las tareas:", error);

    }
};


/* =========================================================
   GENERAR ID
   ========================================================= */

/*
    Combinamos Date.now() con un número aleatorio
    para reducir la posibilidad de repetir un ID.
*/

const generarId = () => {

    return Date.now() + Math.floor(Math.random() * 1000);

};


/* =========================================================
   MOSTRAR MENSAJE DE ERROR
   ========================================================= */

const mostrarError = (mensaje) => {

    mensajeError.textContent = mensaje;

};


/* =========================================================
   LIMPIAR MENSAJE DE ERROR
   ========================================================= */

const limpiarError = () => {

    mensajeError.textContent = "";

};


/* =========================================================
   AGREGAR UNA TAREA
   ========================================================= */

/*
    Esta función recibe el texto escrito por el usuario,
    valida que no esté vacío y crea una nueva tarea.

    Usamos spread para crear un nuevo array en lugar
    de modificar directamente el array anterior.
*/

const agregarTarea = (texto) => {

    const textoLimpio = texto.trim();

    // No permitimos tareas vacías o hechas solamente con espacios.
    if (textoLimpio === "") {

        mostrarError("Por favor, escribe una tarea.");

        return;

    }


    const nuevaTarea = {

        id: generarId(),

        texto: textoLimpio,

        completada: false,

        fecha: new Date().toLocaleDateString("es-CO")

    };


    /*
        Spread:
        Creamos un nuevo array copiando las tareas anteriores
        y agregando la nueva tarea al final.
    */

    tareas = [...tareas, nuevaTarea];


    // Guardamos el nuevo estado.
    guardarTareas();


    // Actualizamos la interfaz.
    renderizar();


    // Limpiamos el campo de texto.
    entradaTarea.value = "";

    limpiarError();

    entradaTarea.focus();

};


/* =========================================================
   ALTERNAR ESTADO DE UNA TAREA
   ========================================================= */

/*
    Esta función permite completar o desmarcar una tarea.

    Usamos map() porque queremos recorrer el array
    y modificar solamente la tarea cuyo ID coincide.
*/

const alternarTarea = (id) => {

    tareas = tareas.map((tarea) => {

        if (tarea.id === id) {

            /*
                Destructuring:
                copiamos las propiedades de la tarea y cambiamos
                solamente el valor de completada.
            */

            const {
                id,
                texto,
                completada,
                fecha
            } = tarea;

            return {
                id,
                texto,
                fecha,
                completada: !completada
            };
        }

        return tarea;

    });


    guardarTareas();

    renderizar();

};


/* =========================================================
   ELIMINAR UNA TAREA
   ========================================================= */

/*
    filter() nos permite crear un nuevo array dejando
    únicamente las tareas cuyo ID sea diferente al que
    queremos eliminar.
*/

const eliminarTarea = (id) => {

    tareas = tareas.filter((tarea) => tarea.id !== id);

    guardarTareas();

    renderizar();

};


/* =========================================================
   EDITAR UNA TAREA
   ========================================================= */

/*
    Para editar utilizamos prompt().
    Primero buscamos la tarea y después le pedimos
    al usuario el nuevo texto.
*/

const editarTarea = (id) => {

    const tareaEncontrada = tareas.find(
        (tarea) => tarea.id === id
    );


    if (!tareaEncontrada) {

        return;

    }


    const nuevoTexto = prompt(
        "Edita tu tarea:",
        tareaEncontrada.texto
    );


    // Si el usuario cancela el prompt, no hacemos nada.
    if (nuevoTexto === null) {

        return;

    }


    const textoLimpio = nuevoTexto.trim();


    if (textoLimpio === "") {

        mostrarError("La tarea no puede quedar vacía.");

        return;

    }


    /*
        Usamos map() para reemplazar solamente
        la tarea que estamos editando.
    */

    tareas = tareas.map((tarea) => {

        if (tarea.id === id) {

            return {
                ...tarea,
                texto: textoLimpio
            };

        }

        return tarea;

    });


    guardarTareas();

    renderizar();

    limpiarError();

};


/* =========================================================
   OBTENER TAREAS SEGÚN EL FILTRO
   ========================================================= */

/*
    filter() se utiliza aquí para decidir qué tareas
    se deben mostrar en pantalla.
*/

const obtenerTareasFiltradas = () => {

    if (filtroActual === "pendientes") {

        return tareas.filter(
            (tarea) => !tarea.completada
        );

    }


    if (filtroActual === "completadas") {

        return tareas.filter(
            (tarea) => tarea.completada
        );

    }


    return tareas;

};


/* =========================================================
   CREAR ELEMENTO DE UNA TAREA
   ========================================================= */

/*
    En lugar de usar innerHTML para introducir el texto
    escrito por el usuario, utilizamos createElement()
    y textContent.

    Esto evita que alguien pueda escribir código HTML
    o JavaScript dentro de una tarea y que el navegador
    lo ejecute.
*/

const crearElementoTarea = (tarea) => {

    /*
        Destructuring para obtener las propiedades
        que necesitamos de la tarea.
    */

    const {
        id,
        texto,
        completada,
        fecha
    } = tarea;


    const elementoTarea = document.createElement("li");

    elementoTarea.className = "tarea";

    elementoTarea.dataset.id = id;


    if (completada) {

        elementoTarea.classList.add("completada");

    }


    /*
        Creamos el checkbox.
    */

    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";

    checkbox.className = "checkbox-tarea";

    checkbox.checked = completada;

    checkbox.dataset.accion = "completar";


    /*
        Creamos el contenedor donde aparecerán
        el texto y la fecha.
    */

    const informacion = document.createElement("div");

    informacion.className = "informacion-tarea";


    const textoTarea = document.createElement("span");

    textoTarea.className = "texto-tarea";

    textoTarea.textContent = texto;


    const fechaTarea = document.createElement("small");

    fechaTarea.className = "fecha-tarea";

    fechaTarea.textContent = `Creada: ${fecha}`;


    informacion.appendChild(textoTarea);

    informacion.appendChild(fechaTarea);


    /*
        Creamos los botones de editar y eliminar.
    */

    const acciones = document.createElement("div");

    acciones.className = "acciones-tarea";


    const botonEditar = document.createElement("button");

    botonEditar.type = "button";

    botonEditar.className = "boton-editar";

    botonEditar.textContent = "✏️";

    botonEditar.title = "Editar tarea";

    botonEditar.dataset.accion = "editar";


    const botonEliminar = document.createElement("button");

    botonEliminar.type = "button";

    botonEliminar.className = "boton-eliminar";

    botonEliminar.textContent = "🗑️";

    botonEliminar.title = "Eliminar tarea";

    botonEliminar.dataset.accion = "eliminar";


    acciones.appendChild(botonEditar);

    acciones.appendChild(botonEliminar);


    /*
        Finalmente juntamos todas las partes de la tarea.
    */

    elementoTarea.appendChild(checkbox);

    elementoTarea.appendChild(informacion);

    elementoTarea.appendChild(acciones);


    return elementoTarea;

};


/* =========================================================
   RENDERIZAR LA LISTA
   ========================================================= */

/*
    Esta es una de las funciones más importantes.

    Primero limpiamos lo que había en pantalla.
    Después obtenemos las tareas que corresponden al filtro
    y las volvemos a construir desde el estado.

    Así mantenemos al estado como única fuente de verdad.
*/

const renderizar = () => {

    listaTareas.replaceChildren();


    const tareasVisibles = obtenerTareasFiltradas();


    /*
        map() transforma cada objeto del array
        en un elemento HTML.
    */

    tareasVisibles
        .map((tarea) => crearElementoTarea(tarea))
        .forEach((elemento) => {

            listaTareas.appendChild(elemento);

        });


    /*
        Si no existen tareas visibles mostramos un mensaje.
    */

    if (tareasVisibles.length === 0) {

        mensajeVacio.style.display = "block";

    } else {

        mensajeVacio.style.display = "none";

    }


    actualizarEstadisticas();

};


/* =========================================================
   ACTUALIZAR ESTADÍSTICAS
   ========================================================= */

/*
    reduce() nos permite calcular cuántas tareas
    están completadas.

    También usamos filter() para obtener las pendientes.
*/

const actualizarEstadisticas = () => {

    const total = tareas.length;


    /*
        reduce() acumula el número de tareas completadas.
    */

    const completadas = tareas.reduce(
        (contador, tarea) => {

            return contador + (tarea.completada ? 1 : 0);

        },
        0
    );


    const pendientes = tareas.filter(
        (tarea) => !tarea.completada
    ).length;


    /*
        Actualizamos los textos utilizando template literals.
    */

    contador.textContent =
        `${completadas} de ${total} completadas`;


    totalTareas.textContent = total;

    totalCompletadas.textContent = completadas;

    totalPendientes.textContent = pendientes;


    /*
        Calculamos el porcentaje para la barra de progreso.
    */

    const porcentaje = total === 0
        ? 0
        : (completadas / total) * 100;


    barraProgreso.style.width = `${porcentaje}%`;

};


/* =========================================================
   DELEGACIÓN DE EVENTOS
   ========================================================= */

/*
    En lugar de poner un listener en cada botón de cada tarea,
    ponemos solamente uno en la lista.

    Esto se conoce como delegación de eventos.

    Así también funciona para las tareas que se creen después.
*/

listaTareas.addEventListener("click", (evento) => {

    const elementoAccion = evento.target.closest(
        "[data-accion]"
    );


    if (!elementoAccion) {

        return;

    }


    const elementoTarea = elementoAccion.closest(".tarea");


    if (!elementoTarea) {

        return;

    }


    const id = Number(elementoTarea.dataset.id);

    const accion = elementoAccion.dataset.accion;


    if (accion === "completar") {

        alternarTarea(id);

    }


    if (accion === "editar") {

        editarTarea(id);

    }


    if (accion === "eliminar") {

        eliminarTarea(id);

    }

});


/* =========================================================
   EVENTO PARA EL CHECKBOX
   ========================================================= */

/*
    El checkbox utiliza change porque es el evento más
    apropiado cuando cambia su estado.
*/

listaTareas.addEventListener("change", (evento) => {

    if (!evento.target.matches(".checkbox-tarea")) {

        return;

    }


    const elementoTarea = evento.target.closest(".tarea");

    const id = Number(elementoTarea.dataset.id);


    alternarTarea(id);

});


/* =========================================================
   EVENTO DEL FORMULARIO
   ========================================================= */

formulario.addEventListener("submit", (evento) => {

    /*
        Evitamos que el formulario recargue la página.
    */

    evento.preventDefault();


    agregarTarea(entradaTarea.value);

});


/* =========================================================
   EVENTOS DE LOS FILTROS
   ========================================================= */

botonesFiltro.forEach((boton) => {

    boton.addEventListener("click", () => {

        /*
            Obtenemos el filtro guardado en data-filtro.
        */

        filtroActual = boton.dataset.filtro;


        /*
            Quitamos la clase activo de todos los botones.
        */

        botonesFiltro.forEach((otroBoton) => {

            otroBoton.classList.remove("activo");

        });


        /*
            Ponemos activo solamente el botón seleccionado.
        */

        boton.classList.add("activo");


        renderizar();

    });

});


/* =========================================================
   BORRAR TODAS LAS TAREAS COMPLETADAS
   ========================================================= */

botonBorrarCompletadas.addEventListener(
    "click",
    () => {

        /*
            filter() deja solamente las tareas pendientes.
        */

        tareas = tareas.filter(
            (tarea) => !tarea.completada
        );


        guardarTareas();

        renderizar();

    }
);


/* =========================================================
   INICIALIZACIÓN
   ========================================================= */

/*
    Cuando la página inicia:

    1. Recuperamos las tareas guardadas.
    2. Las mostramos en pantalla.
*/

cargarTareas();

renderizar();