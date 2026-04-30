#include <stdio.h>
#include "../include/auction.h"
#include "../include/utils.h"

int main() {
    Auction auction = {NULL, NULL};
    
    // Setup teams
    append_node(&auction.teams, create_team("RCB", 100000000));
    append_node(&auction.teams, create_team("CSK", 100000000));
    append_node(&auction.teams, create_team("MI", 100000000));

    // Load players
    load_players_from_file("data/players.txt", &auction.available_players);

    if (auction.available_players == NULL) {
        printf("No players loaded. Check data/players.txt\n");
        return 1;
    }

    start_auction(&auction);

    // Display final teams
    print_header("FINAL SQUADS");
    Node *t_node = auction.teams;
    while (t_node) {
        display_team((Team*)t_node->data);
        t_node = t_node->next;
    }

    return 0;
}
