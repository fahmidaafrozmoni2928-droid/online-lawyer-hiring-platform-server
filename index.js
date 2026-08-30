const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const express = require('express');
const dotenv = require('dotenv');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const cors = require("cors");
dotenv.config()

const app = express();
app.use(cors());
app.use(express.json());


const uri = process.env.MONGODB_URI;
const PORT = process.env.PORT

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

//async function run() {
 // try {
    // Connect the client to the server	(optional starting in v4.7)
   // await client.connect();

   client.connect(() => {
    console.log('connecting to mongo db')
   }).catch(console.dir)

     const db = client.db("legalease");
     const lawyerCollection = db.collection("lawyer-hiring");
     const hiringCollection = db.collection("hirings");
    
    const usersCollection = db.collection("user");
    const commentsCollection = db.collection("comments");
    const paymentCollection = db.collection("payment");
    
  
    

  //  app.get("/lawyers", async (req, res) => {
 // const result = await lawyerCollection.find().toArray();
 // res.send(result);
//});

/* app.get("/lawyers", async(req, res) => {



      const { search, specialization } = req.query;
       const query = {}
      
      if(specialization && specialization !== "All"){
        query.specialization = specialization;
      }
      if(search) {
        cursor =  lawyerCollection.find({
          $or: [
            {
              name: {
                $regex: search,
                $options: 'i',
              },
            },
            {
              specialization: {
                $regex: search,
                $options: 'i',
              },
            },
          ],
        });
      }
     // else{
       //  cursor = lawyerCollection.find();
     // }

      const cursor = lawyerCollection.find(query);
      
      const result = await cursor.toArray();
      console.log(result);

      res.send(result);
    });*/

    app.get("/lawyers", async (req, res) => {
  const { search, specialization } = req.query;

  const query = {};

 // if (specialization && specialization !== "All") {
   // query.specialization = specialization;
 // }


    if (specialization) {
    query.specialization = {
      $regex: specialization,
      $options: "i",
    };
  }


  if (search) {
    query.$or = [
      {
        name: {
          $regex: search,
          $options: "i",
        },
      },
      {
        specialization: {
          $regex: search,
          $options: "i",
        },
      },
    ];
  }

  const cursor = lawyerCollection.find(query);
console.log(req.query);
console.log(query);
  const result = await cursor.toArray();

  res.send(result);
});



app.get("/lawyers/:id", async (req, res) => {
  const id = req.params.id;
  const result = await lawyerCollection.findOne({
    _id: new ObjectId(id),
  });
  res.send(result);
});

/*app.patch("/lawyers/:id", async(req, res) => {
  const id = req.params.id;
  const  { name, bio, consultationFee, photo, specialization } = req.body;
  const result = await lawyerCollection.updateOne(
     { _id: new ObjectId(id) },
    {
      $set: {
        name,
         bio,
          consultationFee,
           photo, 
           specialization,
      },
    }
  )

    res.send(result);
})*/

app.get("/lawyers/email/:email", async (req, res) => {
  try {
    const email = req.params.email;

    const result = await lawyerCollection.findOne({ email });

    if (!result) {
      return res.status(404).send({ message: "Lawyer not found" });
    }

    res.send(result);
  } catch (error) {
    console.log(error);
    res.status(500).send({ message: "Server Error" });
  }
});

app.patch("/lawyers/email/:email", async (req, res) => {
  try {
    const email = req.params.email;

    const { name, photo, bio, specialization, consultationFee } = req.body;

    const result = await lawyerCollection.updateOne(
      { email },
      {
        $set: {
          name,
          photo,
          bio,
          specialization,
          consultationFee,
        },
      }
    );

    res.send(result);
  } catch (error) {
    console.log(error);
    res.status(500).send({ message: "Server Error" });
  }
});

app.get("/user/:email", async (req, res) => {
  const email = req.params.email;

  const result = await usersCollection.findOne({ email });

  res.send(result);
});

app.patch("/user/:email", async (req, res) => {
  const email = req.params.email;
  const { name, image } = req.body;

  const result = await usersCollection.updateOne(
    { email },
    {
      $set: {
        name,
        image,
        
      },
    }
  );

  res.send(result);
});








app.post("/hirings", async (req, res) => {
  const hiring = req.body;

  hiring.status = "pending";
   hiring.createdAt = new Date();

  const result = await hiringCollection.insertOne(hiring);

  res.send(result);
});

app.get("/hirings/user/:email", async (req, res) => {
  const email = req.params.email;

  const result = await hiringCollection
    .find({ userEmail: email })
    .toArray();

  res.send(result);
});

app.post("/comments", async (req, res) => {
  const comment = req.body;

  // Check user hired this lawyer
  const hired = await hiringCollection.findOne({
    userEmail: comment.userEmail,
    lawyerId: comment.lawyerId,
     
  });
   console.log("Hired:", hired);

  if (!hired) {
    return res.status(403).send({
      success: false,
      message: "You must hire this lawyer before commenting.",
    });
  }

  const result = await commentsCollection.insertOne(comment);

  res.send({
    success: true,
    insertedId: result.insertedId,
  });
});

app.get("/comments/:email", async (req, res) => {
  const email = req.params.email;

  const result = await commentsCollection
    .find({ userEmail: email })
    .toArray();

  res.send(result);
});

app.patch("/comments/:id", async (req, res) => {
  const id = req.params.id;

  const result = await commentsCollection.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        comment: req.body.comment,
      },
    }
  );

  res.send(result);
});

app.delete("/comments/:id", async (req, res) => {
  const id = req.params.id;

  const result = await commentsCollection.deleteOne({
    _id: new ObjectId(id),
  });

  res.send(result);
});



app.patch("/hirings/accept/:id", async (req, res) => {
  const id = req.params.id;

  const result = await hiringCollection.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        status: "accepted",
      },
    }
  );

  res.send(result);
});
app.patch("/hirings/reject/:id", async (req, res) => {
  const id = req.params.id;

  const result = await hiringCollection.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        status: "rejected",
      },
    }
  );

  res.send(result);
});

app.get("/users", async (req, res) => {
  const users = await usersCollection.find().toArray();
  res.send(users);
});

app.patch("/users/:id", async (req, res) => {
  const id = req.params.id;
  const { role } = req.body;

  const result = await usersCollection.updateOne(
    {_id: new ObjectId(id)},
    {
      $set: {
        role: role,
      },
    }
  );

  res.send(result);
});

app.delete("/users/:id", async (req, res) => {
  const id = req.params.id;

  const result = await usersCollection.deleteOne({
    _id: new ObjectId(id),
  });

  res.send(result);
});

app.get("/analytics", async (req, res) => {
  const totalUsers = await usersCollection.countDocuments({
    role: "user",
  });

  const totalLawyers = await usersCollection.countDocuments({
    role: "lawyer",
  });

  const analytics = await paymentCollection
    .aggregate([
      {
        $group: {
          _id: null,
          totalHires: { $sum: 1 },
          totalRevenue: { $sum: "$consultationFee" },
        },
      },
      {
        $project: {
          _id: 0,
          totalHires: 1,
          totalRevenue: 1,
        },
      },
    ])
    .toArray();

  res.send({
    totalUsers,
    totalLawyers,
    totalHires: analytics[0]?.totalHires || 0,
    totalRevenue: analytics[0]?.totalRevenue || 0,
  });
});



app.post("/payment", async (req, res) => {
  const {
    _id,
    lawyerId,
    userEmail,
    lawyerEmail,
    consultationFee,
    transactionId,
    
  } = req.body;

  const hiring = await hiringCollection.findOne({
    _id: new ObjectId(_id),
  });

  if (!hiring) {
    return res.status(404).send({
      message: "Hiring not found",
    });
  }

  if (hiring.paymentStatus === "Paid") {
    return res.send({
      message: "Already Paid",
    });
  }

  const paymentData = {
    _id,
    lawyerId,
    userEmail,
    lawyerEmail,
    consultationFee,
    transactionId,
    
    paymentStatus: "Paid",
    paidAt: new Date(),
  };

  await paymentCollection.insertOne(paymentData);

  await hiringCollection.updateOne(
    {
      _id: new ObjectId(_id),
    },
    {
      $set: {
        paymentStatus: "Paid",
      },
    }
  );

  res.send({
    success: true,
    message: "Payment Successful",
  });
});

app.get("/payment/:email", async (req, res) => {
  const { email } = req.params;

  const result = await paymentCollection
    .find({ userEmail: email })
    .toArray();

  res.send(result);
});

app.get("/all-transactions", async(req, res) => {
  const result = await paymentCollection.find().toArray();

  res.send(result);
});





//app.get("/featured-lawyers", async(req, res) => {
  //const result = await lawyerCollection.find()
  //.sort({ createdAt: -1 })
 // .limit(6)
 // .toArray();

 // res.send(result);
//});

app.get("/pagination", async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 6;

  const skip = (page - 1) * limit;

  const total = await lawyerCollection.countDocuments();

  const lawyers = await lawyerCollection
    .find()
    .skip(skip)
    .limit(limit)
    .toArray();

  res.send({
    lawyers,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
  });
});

 


app.get("/hirings/lawyer/:email", async (req, res) => {
  const email = req.params.email;

  const result = await hiringCollection
    .find({ lawyerEmail: email })
    .toArray();

  res.send(result);
});




    // Send a ping to confirm a successful connection
   // await client.db("admin").command({ ping: 1 });
   // console.log("Pinged your deployment. You successfully connected to MongoDB!");
  //} finally {
    // Ensures that the client will close when you finish/error
   // await client.close();
 // }
//}
//run().catch(console.dir);

app.get('/', (req,res) => {
    res.send('server is running fine')
})





app.listen(PORT, ()=> {
    console.log(`Server running on port ${PORT}`)
})

module.exports = app;