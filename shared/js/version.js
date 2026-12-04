/**
 * ====================================================================
 * APPLICATION : OùQAC - Partagé (Admin & Communauté)
 * FICHIER : version.js
 * RÔLE : Source unique du numéro de version de l'application
 * ====================================================================
 * * DESCRIPTION :
 * Le numéro de version n'est écrit qu'ici. Le panel admin l'importe pour
 * l'inscrire dans les métadonnées du graphe exporté (graph.json).
 * Pour publier une nouvelle version, modifier ce fichier ET le champ
 * "version" de package.json : tests/version.test.js vérifie qu'ils
 * correspondent.
 **/

export const APP_VERSION = "1.1.0";
