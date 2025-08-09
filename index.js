const express = require("express");
const mongoose = require("mongoose");
const app = express();

mongoose.connect("mongodb://localhost:27017/drugstore");

app.use(express.json());

const Drug = mongoose.model("Drug", {
  name: { type: String }, // { type: String, required : true, unique : true }
  quantity: Number,
});

app.get("/", (req, res) => {
  try {
    return res
      .status(200)
      .json("Bienvenue dans le service d'inventaire du DrugStore");
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// CREATE :
app.post("/drugs", async (req, res) => {
  try {
    // on va rechercher si le médicament est deja en BDD (recherche via son name)
    const existingDrug = await Drug.findOne({ name: req.body.name });
    // findOne retourne :
    // - un objet s'il trouve kek chose
    // - null s'il ne trouve rien
    if (existingDrug) {
      // si le médicament existe déjà
      return res.status(400).json({
        message: "Drug already exists",
      });
    }

    // console.log(req.body); // { name: 'ASPEGIC', quantity: 10 }
    const newDrug = new Drug({
      name: req.body.name,
      quantity: req.body.quantity,
    });
    // console.log(newDrug); // affiche le medicament créé :
    // {
    //   name: 'ASPEGIC',
    //   quantity: 10,
    //   _id: new ObjectId('68906dcfcbebd146d9a83e6a')
    // }
    await newDrug.save();
    return res.status(201).json(newDrug);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// READ
app.get("/drugs", async (req, res) => {
  try {
    const allDrugs = await Drug.find();
    return res.status(200).json(allDrugs);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// UPDATE
app.put("/drugs/add/:id", async (req, res) => {
  try {
    // console.log(req.params); // { id: '68906ed5116e0531c0c0d1a0' }
    // console.log(req.body); // { quantity: 7 }
    // récupérer dans la BDD le document (médicament) que l'on veut modifier
    const drugToModify = await Drug.findById(req.params.id);

    // si l'id n'existe pas en BDD :
    if (!drugToModify) {
      return res.status(400).json({
        message: "Bad request",
      });
    }
    // const drugToModify = await Drug.findOne({ _id: req.params.id });
    // console.log(drugToModify);
    //{
    //   _id: new ObjectId('68906ed5116e0531c0c0d1a0'),
    //   name: 'PROZAC',
    //   quantity: 30,
    //   __v: 0
    // }
    // faire la modif.
    drugToModify.quantity = drugToModify.quantity + req.body.quantity;
    // console.log(drugToModify); // affiche le médicament avec la quantité modifiée
    // enregistrer la modif

    // avec findByIdAndUpdate :
    // const modifiedDrug = await Drug.findByIdAndUpdate(
    //   req.params.id,
    //   { $inc: { quantity: req.body.quantity } },
    //   { new: true }
    // );

    drugToModify.save();
    return res
      .status(200)
      .json(`${req.body.quantity} ${drugToModify.name} ont été ajoutés`);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

app.put("/drugs/remove/:id", async (req, res) => {
  try {
    // console.log(req.params); // { id: '68906e4ca46afc02b16e9835' }
    // console.log(req.body); // { quantity: 40 }
    const drugToModify = await Drug.findById(req.params.id);
    if (!drugToModify) {
      return res.status(400).json({
        message: "Bad request",
      });
    }
    if (drugToModify.quantity > req.body.quantity) {
      drugToModify.quantity -= req.body.quantity;
      await drugToModify.save();
      return res
        .status(200)
        .json(`${req.body.quantity} ${drugToModify.name} ont été retirés`);
    } else {
      return res.status(400).json({
        message: "Invalid quantity",
      });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

app.all(/.*/, (req, res) => {
  return res.status(404).json("Not found");
});

app.listen(3000, () => {
  console.log("Server started 💊");
});
