const http = require('http');
const url = require('url');
const { MongoClient } = require('mongodb');

const mongoUrl = "mongodb+srv://rim:rimb@cluster0.qwegikj.mongodb.net/?appName=Cluster0";
const dbName = "Stock";
const collectionName = "PublicCompanies";

var port = process.env.PORT || 3000;

const client = new MongoClient(mongoUrl);

//function for db search
async function searchDb(searchType, term){

    //connect to db
    await client.connect();
    const db = client.db(dbName);
    const coll = db.collection(collectionName);

    let query;

    //search based on type (company or ticker)
    if(searchType ==='ticker'){
        query = {ticker: term};
    } else{
        query = {company: term};
    }

    //use find to get search matches from the db
    //make array of search results
    const results = await coll.find(query).toArray();
    return results;
}

//create a server
http.createServer(async(req, res)=>{
    //parse url to get pathname
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname; 

    //home view
    if(path === "/"){
        //write the form
        res.write(`
            <html>
            <body>
                <h1>Stock Ticker Search</h1>
                <form method="get" action="/process">

                <label for=ticker>Search by Ticker</label>
                <input type="radio" name="searchType" id="ticker" value="ticker">

                <label for=company>Search by Company Name</label>
                <input type="radio" name="searchType" id="company" value="company">
                <br><br>

                <input type="text" name="term" placeholder="Enter ticker or company" required>
                <br><br>

                <input type="submit" value="Search">
                </form>
            </body>
            </html>
        `);
    }
    //process view
    else if(path === "/process"){
        //get the searchType and term that were entered into the form
        const q = parsedUrl.query;
        const searchType = q.searchType;
        const term = q.term;

        //query the db using the searchDb function
        try{
            const matches = await searchDb(searchType, term);
            
            //write the results to the page
            res.writeHead(200, { "Content-Type": "text/html" });
            res.write('<h1>Search Results</h1>');
            matches.forEach(m => {
                res.write("Name: " + m.company + 
                    "<br>Ticker: " + m.ticker + 
                    "<br>Price: $" + m.price + "<br><br>");
            });
            res.end();
        } catch(err){
            console.log("Database error:", err);
        }
    }
}).listen(port);