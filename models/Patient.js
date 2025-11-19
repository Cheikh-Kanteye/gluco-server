class Patient {
  constructor(id, nom, prenom, email = null) {
    this.id = id;
    this.nom = nom;
    this.prenom = prenom;
    this.email = email;
    this.derniereConnexion = new Date().toISOString();
    this.createdAt = new Date().toISOString();
  }

  // Méthode pour mettre à jour la dernière connexion
  updateLastConnection() {
    this.derniereConnexion = new Date().toISOString();
  }

  // Méthode pour obtenir le nom complet
  getFullName() {
    return `${this.prenom} ${this.nom}`;
  }

  // Méthode pour sérialiser pour l'API
  toJSON() {
    return {
      id: this.id,
      nom: this.nom,
      prenom: this.prenom,
      email: this.email,
      derniereConnexion: this.derniereConnexion,
      createdAt: this.createdAt,
    };
  }
}

module.exports = Patient;
