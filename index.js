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

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

     const db = client.db("legalease");
    const lawyerCollection = db.collection("lawyer-hiring");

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
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
   // await client.close();
  }
}
run().catch(console.dir);

app.get('/', (req,res) => {
    res.send('server is running fine')
})





app.listen(PORT, ()=> {
    console.log(`Server running on port ${PORT}`)
})