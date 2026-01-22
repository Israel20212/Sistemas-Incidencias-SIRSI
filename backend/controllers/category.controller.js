const Category = require("../models/category.model.js");

exports.findAll = (req, res) => {
    Category.getAll((err, data) => {
        if (err)
            res.status(500).send({
                message: err.message || "Some error occurred while retrieving categories."
            });
        else res.send(data);
    });
};

exports.create = (req, res) => {
    if (!req.body) {
        res.status(400).send({
            message: "Content can not be empty!"
        });
        return;
    }

    const category = new Category({
        name: req.body.name
    });

    Category.create(category, (err, data) => {
        if (err)
            res.status(500).send({
                message: err.message || "Some error occurred while creating the Category."
            });
        else res.send(data);
    });
};

exports.update = (req, res) => {
    if (!req.body) {
        res.status(400).send({
            message: "Content can not be empty!"
        });
        return;
    }

    Category.updateById(
        req.params.id,
        new Category(req.body),
        (err, data) => {
            if (err) {
                if (err.kind === "not_found") {
                    res.status(404).send({
                        message: `Not found Category with id ${req.params.id}.`
                    });
                } else {
                    res.status(500).send({
                        message: "Error updating Category with id " + req.params.id
                    });
                }
            } else res.send(data);
        }
    );
};

exports.delete = (req, res) => {
    Category.remove(req.params.id, (err, data) => {
        if (err) {
            if (err.kind === "not_found") {
                res.status(404).send({
                    message: `Not found Category with id ${req.params.id}.`
                });
            } else {
                res.status(500).send({
                    message: "Could not delete Category with id " + req.params.id
                });
            }
        } else res.send({ message: `Category was deleted successfully!` });
    });
};
