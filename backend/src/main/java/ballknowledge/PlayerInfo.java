package ballknowledge;

import java.util.List;

/**
 * one player from the roster, in the correct format the frontend needs
 * returned in list and converted to JSON by jackson library 
 */
public record PlayerInfo(int id, String name, String nbaTeam, String pos, double salary, int ovr, boolean taken) {

public static List<PlayerInfo> fromRoster(DataFrame roster) {
// get column indexes to collect each player info from the roster data frame
List<String> cols = roster.getColumns();
    int idCol = cols.indexOf("ID");
    int nameCol = cols.indexOf("Player");
    int nbaTeamCol = cols.indexOf("Team");
    int posCol = cols.indexOf("Pos");
    int salaryCol = cols.indexOf("Salary");
    int ovrCol = cols.indexOf("OVR");
    int takenCol = cols.indexOf("Taken");

    
    List<PlayerInfo> players = new java.util.ArrayList<>();
    for (List<Object> row :roster.getRows()) 
    {
        try {
             players.add(new PlayerInfo( 
        Integer.parseInt(row.get(idCol).toString()),
        row.get(nameCol).toString(),
        row.get(nbaTeamCol).toString(),
        row.get(posCol).toString(),
        Double.parseDouble(row.get(salaryCol).toString()),
        Integer.parseInt(row.get(ovrCol).toString()),
        Boolean.parseBoolean(row.get(takenCol).toString())
             ));
              
        } catch (RuntimeException e) {
            System.out.println("skkipping row due to error: " + e.getMessage());
        }
        
    }
    return players;
}
}


