
package ballknowledge;

// javalin for the serverside logic
import io.javalin.Javalin;


import java.util.Map;
import java.util.List;
import java.io.File;
import java.util.concurrent.ConcurrentHashMap;
/**
 * 
 * runs a javalin server on a port. Calls for data. CORS is endabled so the frontend origin can read the servers response 
 */
public class App {
    public static final int PORT = 7070;
    public static final String FRONTEND_ORIGIN = "http://localhost:5173";
    public static final int ROUNDS = 10;
    public static final String ROSTER_FILE = "data/players.csv";
    // concurent hashmap to store multiple drafts
    private static final Map<String, Draft> drafts = new ConcurrentHashMap<>();
    public static void main(String[] args)
        {
        
        loadRoster();
        // Create the server and allow the React frontend to read its responses (CORS)
        Javalin app = Javalin.create(config -> {
            config.bundledPlugins.enableCors(cors -> {
            cors.addRule(it -> it.allowHost(FRONTEND_ORIGIN));
            });
        }).start(PORT);
        
    
        app.get("/api/health", ctx -> ctx.json(Map.of("ok", true)));
        app.post("/api/drafts", ctx -> {
            //checks if req is valid
            DraftRequest req;
            try {
                req = ctx.bodyAsClass(DraftRequest.class);
            } catch (Exception e) {
                ctx.status(400).json(Map.of("error", "Invalid request body"));
                return;
            }
            String uniqueCode = java.util.UUID.randomUUID().toString().substring(0, 4).toUpperCase();
            // checks if draft is valid
            // and saves it to the drafts map if it is valid
            try {
                Draft draft = new Draft(req.teams(), ROUNDS, req.budget(), uniqueCode);
                drafts.put(uniqueCode, draft);
            } catch (Exception e) {
                ctx.status(400).json(Map.of("error",e.getMessage()));
                return;
            }
            ctx.status(201).json(Map.of("draftCode", uniqueCode));
       });
            app.get("/api/drafts/{code}", ctx -> {
            String code = ctx.pathParam("code").toUpperCase();
            Draft draft = drafts.get(code);
            if (draft == null) {
                ctx.status(404).json(Map.of("error", "No draft found with code " + code));
                return;
            }
            ctx.json(draft.toState());
        });    
        // return every player in roster
        app.get("/api/players", ctx -> {
            DataFrame roster = Importer.getAvailableRoster();
            if (roster == null) {
                ctx.status(500).json(Map.of("error", "Roster not loaded"));
                return;
            }
            ctx.json(PlayerInfo.fromRoster(roster));
        });
    }
        private static void loadRoster()
        {
            File file = new File(ROSTER_FILE);
            if(!file.exists())
            {
                System.out.println("Roster file not found: " + ROSTER_FILE);
                return;
            }
            DataFrame roster = Importer.readDataFrameFromCSV(file);
            //set avilable so the draft can use it to create the draft state
            Importer.setAvailableRoster(roster);   
            System.out.println("Loaded " + roster.getRows().size() + " players from " + ROSTER_FILE);
        }
}