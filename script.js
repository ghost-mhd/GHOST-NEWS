import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://mescevouincapisgvxus.supabase.co";
const SUPABASE_KEY = "sb_publishable_aQ7uZq1ycrc4A_z26UfCmQ_5aPzicI-";
const client = createClient(SUPABASE_URL, SUPABASE_KEY);

const main = document.getElementById("main");
const formulaire = document.getElementById("formulaire");
const titreInput = document.getElementById("titre-input");
const contenuInput = document.getElementById("contenu-input");

function afficherArticle(article, enHaut = false) {
  const titre = document.createElement("h2");
  titre.textContent = article.titre;
  const dates = document.createElement("p");
  dates.className = "date";
  dates.textContent = article.date;
  const contenue = document.createElement("p");
  contenue.textContent = article.contenu;
  const bloc = document.createElement("article");
  const div = document.createElement("div");
  div.className = "actions";
  bloc.appendChild(titre);
  bloc.appendChild(dates);
  bloc.appendChild(contenue);

  // --- Bouton Supprimer ---
  const boutton = document.createElement("button");
  boutton.textContent = "Supprimer";
  boutton.addEventListener("click", async function () {
    if (!confirm("Supprimer cet article ?")) {
      return;
    }
    const { data, error } = await client
      .from("articles")
      .delete()
      .eq("id", article.id)
      .select();
    if (error || data.length === 0) {
      alert("Suppression refusée");
      return;
    }
    bloc.remove();
  });
  div.appendChild(boutton);

  // --- Bouton Modifier ---
  const boutonModifier = document.createElement("button");
  boutonModifier.textContent = "Modifier";
  div.appendChild(boutonModifier);

  boutonModifier.addEventListener("click", function () {
    const titreEdit = document.createElement("input");
    titreEdit.value = titre.textContent;

    const contenueEdit = document.createElement("textarea");
    contenueEdit.value = contenue.textContent;

    titre.replaceWith(titreEdit);
    contenue.replaceWith(contenueEdit);

    const boutonEnregistrer = document.createElement("button");
    boutonEnregistrer.textContent = "Enregistrer";
    div.appendChild(boutonEnregistrer);

    const boutonAnnuler = document.createElement("button");
    boutonAnnuler.textContent = "Annuler";
    div.appendChild(boutonAnnuler);

    boutonModifier.hidden = true;

    function fermerEdition() {
      titreEdit.replaceWith(titre);
      contenueEdit.replaceWith(contenue);
      boutonAnnuler.remove();
      boutonEnregistrer.remove();
      boutonModifier.hidden = false;
    }

    boutonAnnuler.addEventListener("click", fermerEdition);
        boutonEnregistrer.addEventListener("click", async function () {
      const nouveauTitre = titreEdit.value.trim();
      const nouveauContenu = contenueEdit.value.trim();
      if (nouveauTitre === "" || nouveauContenu === "") {
        return;
      }

      const { data, error } = await client
        .from("articles")
        .update({ titre: nouveauTitre, contenu: nouveauContenu })
        .eq("id", article.id)
        .select();

      if (error || data.length === 0) {
        alert("Modification refusée");
        return;
      }

      titre.textContent = nouveauTitre;
      contenue.textContent = nouveauContenu;
      fermerEdition();
    });
  });

  bloc.appendChild(div);
  if (enHaut) {
    main.prepend(bloc);
  } else {
    main.appendChild(bloc);
  }}

async function chargerArticles() {
  const { data, error } = await client
    .from("articles")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    main.textContent = "Impossible de charger les articles.";
    console.error(error);
    return;
  }
  data.forEach(function (article) {
  afficherArticle(article);
});
}

chargerArticles();

formulaire.addEventListener("submit", async function (event) {
  event.preventDefault();
  const titre = titreInput.value.trim();
  const contenu = contenuInput.value.trim();
  if (titre === "" || contenu === "") return;

  const { data, error } = await client
    .from("articles")
    .insert({ titre, contenu })
    .select()
    .single();

  if (error) {
    alert("Publication refusée : vérifie que tu es connecté");
    return;
  }
  afficherArticle(data, true);
  formulaire.reset();
  formulaire.hidden = true;
});

const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("email-input");
const mdpInput = document.getElementById("mdp-input");
const logoutBtn = document.getElementById("logout-btn");
const adminBtn = document.getElementById("admin-btn");
const nouvelBtn = document.getElementById("nouvel-btn");

function majAffichage(session) {
  const connecte = session !== null;
  adminBtn.hidden = connecte;
  loginForm.hidden = true;
  nouvelBtn.hidden = !connecte;
  logoutBtn.hidden = !connecte;
  if (!connecte) {
    formulaire.hidden = true;
  }
  document.body.classList.toggle("admin", connecte);
}

adminBtn.addEventListener("click", function () {
  loginForm.hidden = !loginForm.hidden;
});

nouvelBtn.addEventListener("click", function () {
  formulaire.hidden = !formulaire.hidden;
  menu.hidden = true;
});

client.auth.getSession().then(({ data }) => majAffichage(data.session));
client.auth.onAuthStateChange((event, session) => majAffichage(session));

loginForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  const { error } = await client.auth.signInWithPassword({
    email: emailInput.value.trim(),
    password: mdpInput.value
  });
  if (error) {
    alert("Connexion refusée : " + error.message);
    return;
  }
  loginForm.reset();
});

logoutBtn.addEventListener("click", async function () {
  await client.auth.signOut();
});
const menuBtn = document.getElementById("menu-btn");
const menu = document.getElementById("menu");

menuBtn.addEventListener("click", function () {
  menu.hidden = !menu.hidden;
});

